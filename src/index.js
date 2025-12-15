import React from 'react';
import  AddStudentForm from "./components/Admin/add_StudentForm";
import CameraSection from "./components/Admin/Camers";

import HomeSection from "./components/Admin/home";
import AccountForm from './components/Admin/AccountForm';

import TeacherList from './components/Admin/Teacher_List'
import StudentsList from './components/Admin/Students_List';


import * as ReactDOM from "react-dom/client";
import {
  createBrowserRouter,
  RouterProvider,
} from "react-router-dom";
import ErrorPage from "./components/Admin/error-page";
import AddTeacherForm from './components/Admin/AddTeacher';




const router = createBrowserRouter([
 
  {
      path:"admin/dashboard",
      element: <HomeSection />,
      errorElement: <ErrorPage />,

  },
 
  {
      path:"admin/add_StudentForm",
  element: < AddStudentForm />,
  errorElement: <ErrorPage />,

  },
  {
    path:"admin/AddTeacher",
element: < AddTeacherForm />,
errorElement: <ErrorPage />,

},
  {
      path:"/",
      element: <AccountForm />,
      errorElement: <ErrorPage />,
  },
  
  {
    path:"admin/StudentsList",
  element: <StudentsList />,
  errorElement: <ErrorPage />,

},
{
  path:"admin/TeacherList",
  element: <TeacherList />,
  errorElement: <ErrorPage />,

},
  
  {
      path:"admin/Camers",
  element: <CameraSection />,
  errorElement: <ErrorPage />,

  }

]);

ReactDOM.createRoot(document.getElementById("root")).render(
<React.StrictMode>
  <RouterProvider router={router} />
</React.StrictMode>
);
