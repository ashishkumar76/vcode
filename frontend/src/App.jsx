import { lazy } from "react";
import { Routes, Route } from "react-router-dom";
import MainLayout from "./components/layout/MainLayout";
import ProtectedRoute from "./components/layout/ProtectedRoute";
import GuestRoute from "./components/layout/GuestRoute";
import AdminLayout from "./components/layout/AdminLayout";
import Home from "./pages/Home";

// Route-level code splitting; the editor bundle only loads on problem pages.
const Problems = lazy(() => import("./pages/Problems"));
const ProblemWorkspace = lazy(() => import("./pages/ProblemWorkspace"));
const Login = lazy(() => import("./pages/Login"));
const Signup = lazy(() => import("./pages/Signup"));
const Discuss = lazy(() => import("./pages/Discuss"));
const DiscussionDetail = lazy(() => import("./pages/DiscussionDetail"));
const Profile = lazy(() => import("./pages/Profile"));
const Submissions = lazy(() => import("./pages/Submissions"));
const SubmissionDetail = lazy(() => import("./pages/SubmissionDetail"));
const NotFound = lazy(() => import("./pages/NotFound"));
const Unauthorized = lazy(() => import("./pages/Unauthorized"));
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));
const AdminUsers = lazy(() => import("./pages/admin/AdminUsers"));
const AdminProblems = lazy(() => import("./pages/admin/AdminProblems"));
const AdminProblemEditor = lazy(() => import("./pages/admin/AdminProblemEditor"));
const AdminTestCases = lazy(() => import("./pages/admin/AdminTestCases"));

export default function App() {
    return (
        <Routes>
            <Route element={<MainLayout />}>
                <Route index element={<Home />} />
                <Route path="problems" element={<Problems />} />
                <Route path="problems/:problemSlug" element={<ProblemWorkspace />} />
                <Route path="discuss" element={<Discuss />} />
                <Route path="discuss/:discussionId" element={<DiscussionDetail />} />
                <Route path="unauthorized" element={<Unauthorized />} />

                <Route element={<GuestRoute />}>
                    <Route path="login" element={<Login />} />
                    <Route path="signup" element={<Signup />} />
                </Route>

                <Route element={<ProtectedRoute />}>
                    <Route path="profile" element={<Profile />} />
                    <Route path="submissions" element={<Submissions />} />
                    <Route path="submissions/:submissionId" element={<SubmissionDetail />} />
                </Route>

                <Route element={<ProtectedRoute roles={["ADMIN"]} />}>
                    <Route path="admin" element={<AdminLayout />}>
                        <Route index element={<AdminDashboard />} />
                        <Route path="dashboard" element={<AdminDashboard />} />
                        <Route path="users" element={<AdminUsers />} />
                        <Route path="problems" element={<AdminProblems />} />
                        <Route path="problems/new" element={<AdminProblemEditor />} />
                        <Route path="problems/:problemId/edit" element={<AdminProblemEditor />} />
                        <Route path="problems/:problemId/test-cases" element={<AdminTestCases />} />
                    </Route>
                </Route>

                <Route path="*" element={<NotFound />} />
            </Route>
        </Routes>
    );
}
