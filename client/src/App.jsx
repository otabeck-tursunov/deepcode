import { Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import { useAuth } from "./lib/auth.jsx";
import Home from "./pages/Home.jsx";
import { Register, Login } from "./pages/AuthPages.jsx";
import Onboarding from "./pages/Onboarding.jsx";
import Problems from "./pages/Problems.jsx";
import Problem from "./pages/Problem.jsx";
import Profile from "./pages/Profile.jsx";
import Today from "./pages/Today.jsx";
import Path from "./pages/Path.jsx";
import Lesson from "./pages/Lesson.jsx";
import Review from "./pages/Review.jsx";
import Quiz from "./pages/Quiz.jsx";
import Live from "./pages/Live.jsx";
import Room from "./pages/Room.jsx";
import Groups from "./pages/teacher/Groups.jsx";
import Group from "./pages/teacher/Group.jsx";
import Student from "./pages/teacher/Student.jsx";
import Admin from "./pages/admin/Admin.jsx";
import Rating from "./pages/Rating.jsx";
import GroupJoin from "./pages/GroupJoin.jsx";

function Private({ children }) {
  const { user } = useAuth();
  if (user === undefined) return <p>Yuklanmoqda…</p>;
  return user ? children : <Navigate to="/kirish" replace />;
}

function AdminOnly({ children }) {
  const { user } = useAuth();
  if (user === undefined) return <p>Yuklanmoqda…</p>;
  if (!user) return <Navigate to="/kirish" replace />;
  return user.role === "admin" ? children : <Navigate to="/bugun" replace />;
}

function TeacherOnly({ children }) {
  const { user } = useAuth();
  if (user === undefined) return <p>Yuklanmoqda…</p>;
  if (!user) return <Navigate to="/kirish" replace />;
  return ["teacher", "admin"].includes(user.role) ? children : <Navigate to="/bugun" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="royxat" element={<Register />} />
        <Route path="kirish" element={<Login />} />
        <Route path="boshlash" element={<Private><Onboarding /></Private>} />
        <Route path="masalalar" element={<Problems />} />
        <Route path="masalalar/:slug" element={<Problem />} />
        <Route path="profil" element={<Private><Profile /></Private>} />
        <Route path="bugun" element={<Private><Today /></Private>} />
        <Route path="yol" element={<Private><Path /></Private>} />
        <Route path="dars/:step" element={<Private><Lesson /></Private>} />
        <Route path="admin" element={<AdminOnly><Admin /></AdminOnly>} />
        <Route path="guruhlar" element={<TeacherOnly><Groups /></TeacherOnly>} />
        <Route path="guruhlar/:id" element={<TeacherOnly><Group /></TeacherOnly>} />
        <Route path="guruhlar/:id/oquvchi/:username" element={<TeacherOnly><Student /></TeacherOnly>} />
        <Route path="jonli" element={<Private><Live /></Private>} />
        <Route path="xona/:code" element={<Private><Room /></Private>} />
        <Route path="quiz/kunlik" element={<Private><Quiz mode="daily" /></Private>} />
        <Route path="quiz/mashq" element={<Private><Quiz mode="practice" /></Private>} />
        <Route path="test/:step" element={<Private><Quiz mode="test" /></Private>} />
        <Route path="takrorlash" element={<Private><Review /></Private>} />
        <Route path="reyting" element={<Private><Rating /></Private>} />
        <Route path="u/:username" element={<Private><Profile /></Private>} />
        <Route path="g/:code" element={<GroupJoin />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
