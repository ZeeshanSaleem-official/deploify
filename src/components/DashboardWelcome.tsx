interface DashboardWelcomeProps {
   user: {
      fullName?: string;
   };
}

export default function DashboardWelcome({ user }: DashboardWelcomeProps) {
   return (
      <p className="text-white/40 text-sm">
         Welcome{user?.fullName ? `, ${user.fullName}` : ""}! Your projects will appear here.
      </p>
   );
}
