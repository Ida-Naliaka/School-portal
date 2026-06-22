import React from 'react'
import { Outlet, useLocation } from "react-router-dom";
import PageLayout from "./pageLayout";

const AppLayoutWrapper = () => {

  return (
    <PageLayout>
      <Outlet />
    </PageLayout>
  );
}

export default AppLayoutWrapper