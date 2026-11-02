-- name: GetUserDashboardData :one
SELECT
    json_build_object(
        'user', json_build_object(
            'id', u.id,
            'email', u.email,
            'fullName', u."fullName",
            'avatarUrl', u."avatarUrl",
            'hasPassword', u."passwordHash" IS NOT NULL,
            'createdAt', u."createdAt"
        ),
        'connections', COALESCE(
            (SELECT json_agg(json_build_object(
                'provider', o.provider,
                'providerUsername', o."providerUsername"
            ))
            FROM "userOauthConnections" o
            WHERE o."userId" = u.id),
            '[]'::json
        ),
        'projects', COALESCE(
            (SELECT json_agg(json_build_object(
                'id', p.id,
                'name', p.name,
                'slug', p.slug,
                'gitRepoUrl', p."gitRepoUrl",
                'gitBranch', p."gitBranch",
                'isMonorepo', p."isMonorepo",
                'isFavorite', p."isFavorite",
                'description', p.description,
                'createdAt', p."createdAt",
                'services', COALESCE(
                    (SELECT json_agg(json_build_object(
                        'id', s.id,
                        'name', s.name,
                        'slug', s.slug,
                        'defaultSubdomain', s."defaultSubdomain"
                    ))
                    FROM "projectServices" s
                    WHERE s."projectId" = p.id),
                    '[]'::json
                )
            ))
            FROM (
                SELECT * FROM "projects" p2
                WHERE p2."userId" = u.id
                ORDER BY p2."createdAt" DESC
            ) p),
            '[]'::json
        )
    ) AS dashboard_data
FROM "users" u
WHERE u.id = $1;
