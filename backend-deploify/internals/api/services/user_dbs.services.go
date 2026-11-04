package services

import (
	"context"
	"database/sql"
	"fmt"
	"net/url"
	"regexp"
	"strings"

	_ "github.com/go-sql-driver/mysql"
	"github.com/google/uuid"
	"github.com/ixismail/backend-deploify/internals/api/utils/apperr"
	"github.com/ixismail/backend-deploify/internals/api/utils/crypto"
	"github.com/ixismail/backend-deploify/internals/config/env"
	"github.com/ixismail/backend-deploify/internals/database/repository"
	"github.com/jackc/pgx/v5/pgtype"
	_ "github.com/lib/pq"
	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/mongo"
	"go.mongodb.org/mongo-driver/mongo/options"
)

type UserDbService struct {
	Repo *repository.Queries
	Env  *env.Config
}

func NewUserDbService(repo *repository.Queries, env *env.Config) *UserDbService {
	return &UserDbService{
		Repo: repo,
		Env:  env,
	}
}

type CreateUserDatabaseReq struct {
	Engine   string `json:"engine" validate:"required,oneof=postgres mysql mongodb redis"`
	DbName   string `json:"name" validate:"required,min=3"`
	Password string `json:"password" validate:"required,min=8"`
}

var dbNameRegex = regexp.MustCompile(`^[a-zA-Z0-9_]+$`)
var reservedNames = map[string]bool{"postgres": true, "mysql": true, "root": true, "admin": true, "mongodb": true}

func (s *UserDbService) ProvisionDatabase(ctx context.Context, userID uuid.UUID, req CreateUserDatabaseReq) (*repository.UserDatabase, error) {
	if !dbNameRegex.MatchString(req.DbName) {
		return nil, fmt.Errorf("invalid database name: only letters, numbers, and underscores allowed")
	}
	if reservedNames[req.DbName] {
		return nil, fmt.Errorf("database name is reserved")
	}

	var connectionUrl string

	// Generate a unique suffix (first 8 chars of a UUID without hyphens)
	uuidStr := strings.Replace(uuid.New().String(), "-", "", -1)
	uniqueDbName := fmt.Sprintf("%s_%s", req.DbName, uuidStr[:8])

	switch req.Engine {
	case "postgres":
		if s.Env.PostgresMasterUrl == "" {
			return nil, apperr.NewBadRequest("PostgreSQL provisioning is not configured on this instance.")
		}
		conn, err := sql.Open("postgres", s.Env.PostgresMasterUrl)
		if err != nil {
			return nil, fmt.Errorf("failed to connect to master postgres: %w", err)
		}
		defer conn.Close()

		_, err = conn.ExecContext(ctx, fmt.Sprintf("CREATE DATABASE %s", uniqueDbName))
		if err != nil {
			return nil, fmt.Errorf("failed to create postgres db: %w", err)
		}

		_, err = conn.ExecContext(ctx, fmt.Sprintf("CREATE USER %s WITH ENCRYPTED PASSWORD '%s'", uniqueDbName, req.Password))
		if err != nil {
			return nil, fmt.Errorf("failed to create postgres user: %w", err)
		}

		_, err = conn.ExecContext(ctx, fmt.Sprintf("GRANT ALL PRIVILEGES ON DATABASE %s TO %s", uniqueDbName, uniqueDbName))
		if err != nil {
			return nil, fmt.Errorf("failed to grant privileges: %w", err)
		}

		parsedURL, _ := url.Parse(s.Env.PostgresMasterUrl)
		host := parsedURL.Host
		connectionUrl = fmt.Sprintf("postgresql://%s:%s@%s/%s?sslmode=disable", uniqueDbName, req.Password, host, uniqueDbName)

	case "mysql":
		if s.Env.MysqlMasterUrl == "" {
			return nil, apperr.NewBadRequest("MySQL provisioning is not configured on this instance.")
		}
		conn, err := sql.Open("mysql", s.Env.MysqlMasterUrl)
		if err != nil {
			return nil, fmt.Errorf("failed to connect to master mysql: %w", err)
		}
		defer conn.Close()

		_, err = conn.ExecContext(ctx, fmt.Sprintf("CREATE DATABASE %s", uniqueDbName))
		if err != nil {
			return nil, fmt.Errorf("failed to create mysql db: %w", err)
		}

		_, err = conn.ExecContext(ctx, fmt.Sprintf("CREATE USER '%s'@'%%' IDENTIFIED BY '%s'", uniqueDbName, req.Password))
		if err != nil {
			return nil, fmt.Errorf("failed to create mysql user: %w", err)
		}

		_, err = conn.ExecContext(ctx, fmt.Sprintf("GRANT ALL PRIVILEGES ON %s.* TO '%s'@'%%'", uniqueDbName, uniqueDbName))
		if err != nil {
			return nil, fmt.Errorf("failed to grant mysql privileges: %w", err)
		}

		_, err = conn.ExecContext(ctx, "FLUSH PRIVILEGES")
		if err != nil {
			return nil, fmt.Errorf("failed to flush privileges: %w", err)
		}

		mysqlHostRegex := regexp.MustCompile(`tcp\((.*?)\)`)
		matches := mysqlHostRegex.FindStringSubmatch(s.Env.MysqlMasterUrl)
		host := "localhost:3306"
		if len(matches) > 1 {
			host = matches[1]
		}
		connectionUrl = fmt.Sprintf("mysql://%s:%s@%s/%s", uniqueDbName, req.Password, host, uniqueDbName)

	case "mongodb":
		if s.Env.MongoMasterUrl == "" {
			return nil, apperr.NewBadRequest("MongoDB provisioning is not configured on this instance.")
		}
		clientOptions := options.Client().ApplyURI(s.Env.MongoMasterUrl)
		client, err := mongo.Connect(ctx, clientOptions)
		if err != nil {
			return nil, fmt.Errorf("failed to connect to master mongo: %w", err)
		}
		defer client.Disconnect(ctx)

		db := client.Database(uniqueDbName)
		createUserCmd := bson.D{
			{Key: "createUser", Value: uniqueDbName},
			{Key: "pwd", Value: req.Password},
			{Key: "roles", Value: bson.A{
				bson.D{{Key: "role", Value: "dbOwner"}, {Key: "db", Value: uniqueDbName}},
			}},
		}

		var result bson.M
		err = db.RunCommand(ctx, createUserCmd).Decode(&result)
		if err != nil {
			return nil, fmt.Errorf("failed to create mongo user: %w", err)
		}

		parsedURL, _ := url.Parse(s.Env.MongoMasterUrl)
		host := parsedURL.Host
		connectionUrl = fmt.Sprintf("mongodb://%s:%s@%s/%s", uniqueDbName, req.Password, host, uniqueDbName)

	case "redis":
		return nil, apperr.NewBadRequest("Redis dedicated container provisioning is not yet implemented.")

	default:
		return nil, apperr.NewBadRequest("Unsupported database engine.")
	}

	// Encrypt URL before saving
	encryptedUrl, err := crypto.Encrypt(connectionUrl, s.Env.EncryptionKey)
	if err != nil {
		return nil, fmt.Errorf("failed to encrypt connection string: %w", err)
	}

	// Save to Deploify Database
	pgUserID := pgtype.UUID{Bytes: userID, Valid: true}

	userDb, err := s.Repo.CreateUserDatabase(ctx, repository.CreateUserDatabaseParams{
		UserId:        pgUserID,
		Engine:        req.Engine,
		DbName:        req.DbName,
		ConnectionUrl: encryptedUrl,
	})

	if err != nil {
		return nil, fmt.Errorf("failed to save to database: %w", err)
	}

	// Return the plaintext url to the frontend safely in this request only
	userDb.ConnectionUrl = connectionUrl

	return &userDb, nil
}

func (s *UserDbService) GetUserDatabases(ctx context.Context, userID uuid.UUID) ([]repository.UserDatabase, error) {
	pgUserID := pgtype.UUID{Bytes: userID, Valid: true}
	
	dbs, err := s.Repo.GetUserDatabases(ctx, pgUserID)
	if err != nil {
		return nil, err
	}

	for i := range dbs {
		decrypted, err := crypto.Decrypt(dbs[i].ConnectionUrl, s.Env.EncryptionKey)
		if err == nil {
			dbs[i].ConnectionUrl = decrypted
		}
	}

	return dbs, nil
}

func (s *UserDbService) DeleteDatabase(ctx context.Context, userID uuid.UUID, dbID uuid.UUID) error {
	pgUserID := pgtype.UUID{Bytes: userID, Valid: true}
	pgDbID := pgtype.UUID{Bytes: dbID, Valid: true}

	// 1. Get the DB
	userDb, err := s.Repo.GetUserDatabaseById(ctx, repository.GetUserDatabaseByIdParams{
		ID:     pgDbID,
		UserId: pgUserID,
	})
	if err != nil {
		if err == sql.ErrNoRows {
			return apperr.NewNotFound("Database not found")
		}
		return fmt.Errorf("failed to get database: %w", err)
	}

	// 2. Decrypt URL to extract internal name
	decryptedUrl, err := crypto.Decrypt(userDb.ConnectionUrl, s.Env.EncryptionKey)
	if err != nil {
		return fmt.Errorf("failed to decrypt connection url: %w", err)
	}

	// Parse URL
	var internalDbName string
	var internalUsername string

	u, err := url.Parse(decryptedUrl)
	if err == nil {
		internalDbName = strings.TrimPrefix(u.Path, "/")
		internalUsername = u.User.Username()
	}

	if internalDbName == "" || internalUsername == "" {
		return fmt.Errorf("failed to parse connection string to find internal db name")
	}

	// 3. Drop from Master Container
	switch userDb.Engine {
	case "postgres":
		if s.Env.PostgresMasterUrl != "" {
			if conn, err := sql.Open("postgres", s.Env.PostgresMasterUrl); err == nil {
				defer conn.Close()
				// Drop database (cannot drop if active connections, but this is best effort)
				conn.ExecContext(ctx, fmt.Sprintf("DROP DATABASE IF EXISTS %s", internalDbName))
				conn.ExecContext(ctx, fmt.Sprintf("DROP USER IF EXISTS %s", internalUsername))
			}
		}
	case "mysql":
		if s.Env.MysqlMasterUrl != "" {
			if conn, err := sql.Open("mysql", s.Env.MysqlMasterUrl); err == nil {
				defer conn.Close()
				conn.ExecContext(ctx, fmt.Sprintf("DROP DATABASE IF EXISTS %s", internalDbName))
				conn.ExecContext(ctx, fmt.Sprintf("DROP USER IF EXISTS '%s'@'%%'", internalUsername))
			}
		}
	case "mongodb":
		if s.Env.MongoMasterUrl != "" {
			clientOptions := options.Client().ApplyURI(s.Env.MongoMasterUrl)
			if client, err := mongo.Connect(ctx, clientOptions); err == nil {
				defer client.Disconnect(ctx)
				db := client.Database(internalDbName)
				db.Drop(ctx)
			}
		}
	}

	// 4. Delete from our database
	err = s.Repo.DeleteUserDatabase(ctx, repository.DeleteUserDatabaseParams{
		ID:     pgDbID,
		UserId: pgUserID,
	})
	if err != nil {
		return fmt.Errorf("failed to delete from db: %w", err)
	}

	return nil
}