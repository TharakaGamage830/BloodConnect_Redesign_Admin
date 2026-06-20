import React from "react";
import { useUser } from "../context/UserContext";
import Layout from "./Layout";

const LayoutWrapper = ({ children }) => {
  const { user } = useUser();

  if (!user) return children; // or redirect to login

  return <Layout user={user}>{children}</Layout>;
};

export default LayoutWrapper;