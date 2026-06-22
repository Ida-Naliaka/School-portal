import React from "react";
import { Box } from "@chakra-ui/react";
import PageHeader from "./pageHeader";

const PageLayout = ({title, actions, showBack = true,  children,}) => {

  return (
    <Box>
      <PageHeader
        title={title}
        actions={actions}
        showBack={showBack}
      />

      <Box>{children}</Box>
    </Box>
  )
}

export default PageLayout