import { Routes, Route } from "react-router-dom";
import Home from "../pages/Home";
import Calander from "../pages/Calender";
import Settings from "../pages/Settings";
import Layout from "../layouts/Layout";
import ClassLayout from "../layouts/ClassLayout";
import Stream from "../pages/Stream";
import Classwork from "../pages/classwork/Classwork";
import People from "../pages/People";
import Topic from "../pages/classwork/Topic";
import Quiz_assignment from "../pages/classwork/Quiz_assignment";
import ReusePost from "../pages/classwork/ReusePost";
import Question from "../pages/classwork/Question";
import Material from "../pages/classwork/Material";
import Assignment from "../pages/classwork/Assignment";
import UserForm from "../pages/userForm/UserForm";
import HomePage from "../pages/FrontPage";
import ForgotPassword from "../pages/userForm/ForgetPassword";
import CreateClass from "../pages/classroom/CreateClass";
import JoinClass from "../pages/classroom/JoinClass";
import GetSinglePageAssignment from "../components/assignment/GetSinglePageAssignment";
import AssignmentUsers from "../components/assignment/StudentWork";
import DashboardContent from "../components/dashboard/Admin/DashboardContent";
import DLayout from "../layouts/DLayout";
import Dpeople from "../components/dashboard/Admin/Dpeople";
import UsersContent from "../components/dashboard/Admin/UserContent";
import Teaching from "../pages/Teaching";
import ProtectedRoute from "../components/ProtectedRoute";

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/signup" element={<UserForm />} />
      <Route path="/login" element={<UserForm />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />

      <Route
        path="/create-class"
        element={
          <ProtectedRoute roles={["Instructor", "Admin", "Supervisor"]}>
            <CreateClass />
          </ProtectedRoute>
        }
      />
      <Route
        path="/join-class"
        element={
          <ProtectedRoute>
            <JoinClass />
          </ProtectedRoute>
        }
      />

      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route path="/home" element={<Home />} />
        <Route path="/calendar" element={<Calander />} />
        <Route path="/teaching" element={<Teaching />} />
        <Route path="/settings" element={<Settings />} />

        <Route
          path="/classroom/:classId/assignment/:assignId"
          element={<GetSinglePageAssignment />}
        />
        <Route
          path="/classroom/:classId/assignment/:assignId/studentWork"
          element={<AssignmentUsers />}
        />

        <Route path="classroom/:classId" element={<ClassLayout />}>
          <Route index element={<Stream />} />
          <Route path="stream" element={<Stream />} />
          <Route path="classwork" element={<Classwork />} />
          <Route path="people" element={<People />} />
        </Route>
      </Route>

      <Route
        path="/classroom/:classId/classwork/assignment"
        element={
          <ProtectedRoute roles={["Instructor", "Admin", "Supervisor"]}>
            <Assignment />
          </ProtectedRoute>
        }
      />
      <Route
        path="/classroom/:classId/classwork/quiz"
        element={
          <ProtectedRoute roles={["Instructor", "Admin", "Supervisor"]}>
            <Quiz_assignment />
          </ProtectedRoute>
        }
      />
      <Route
        path="/classroom/:classId/classwork/question"
        element={
          <ProtectedRoute roles={["Instructor", "Admin", "Supervisor"]}>
            <Question />
          </ProtectedRoute>
        }
      />
      <Route
        path="/classroom/:classId/classwork/material"
        element={
          <ProtectedRoute roles={["Instructor", "Admin", "Supervisor"]}>
            <Material />
          </ProtectedRoute>
        }
      />
      <Route
        path="/classroom/:classId/classwork/reuse_post"
        element={
          <ProtectedRoute roles={["Instructor", "Admin", "Supervisor"]}>
            <ReusePost />
          </ProtectedRoute>
        }
      />
      <Route
        path="/classroom/:classId/classwork/topic"
        element={
          <ProtectedRoute roles={["Instructor", "Admin", "Supervisor"]}>
            <Topic />
          </ProtectedRoute>
        }
      />

      <Route
        path="dlayout"
        element={
          <ProtectedRoute roles={["Admin"]}>
            <DLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<DashboardContent />} />
        <Route path="dashboard" element={<DashboardContent />} />
        <Route path="dpeople" element={<Dpeople />} />
        <Route path="usercontent" element={<UsersContent />} />
      </Route>
    </Routes>
  );
};

export default AppRoutes;
