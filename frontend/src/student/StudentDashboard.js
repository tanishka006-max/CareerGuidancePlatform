import { Link } from "react-router-dom";

function StudentDashboard() {
  return (
    <div>
      <h2>Student Dashboard</h2>

      <Link to="/student/mentors">View Mentors</Link><br/>
      <Link to="/student/bookings">My Bookings</Link><br/>
      <Link to="/student/rating">Give Rating</Link>
    </div>
  );
}

export default StudentDashboard;
