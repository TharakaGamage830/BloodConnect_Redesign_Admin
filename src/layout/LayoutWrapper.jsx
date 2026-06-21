import React from "react";
import { useAdmin } from "../context/AdminContext";
import Layout from "./Layout";

const LayoutWrapper = ({ children }) => {
  const { user } = useAdmin();

  if (!user) return children; // or redirect to login

  return <Layout user={user}>{children}</Layout>;
};

export default LayoutWrapper;