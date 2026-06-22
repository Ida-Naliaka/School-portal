import React from "react";
import { Button } from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";
import { ArrowBackIcon } from "@chakra-ui/icons";

//eslint-disable-next-line
const BackButton = ({ label = "", ...props }) => {
    const navigate = useNavigate();
  const handleBack = () => {
  if (window.history.length > 1) {
    navigate(-1);
  } else {
    navigate("/dashboard"); // fallback route
  }
};

  return (
    <Button
      leftIcon={<ArrowBackIcon />}
      variant="ghost"
      onClick={handleBack}
      {...props}
    >
      {label}
    </Button>
  );
}
export default BackButton