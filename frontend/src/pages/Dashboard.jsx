import { useAuth } from "../context/AuthContext";

function Dashboard() {
  const { user, logout } = useAuth();

  return (
    <main>
      <h1>Welcome to SpeakForge AI</h1>

      {user && (
        <>
          <p>Hello, {user.name}</p>
          <p>{user.email}</p>

          {user.profilePicture && (
            <img
              src={user.profilePicture}
              alt={user.name}
              width="80"
              height="80"
            />
          )}
        </>
      )}

      <button onClick={logout}>Logout</button>
    </main>
  );
}

export default Dashboard;