// theme.js
import { extendTheme } from "@chakra-ui/react";

const theme = extendTheme({
  colors: {
    brand: {
      50: "#e6f4ec",
      100: "#c1e4d1",
      200: "#9ad3b4",
      300: "#73c297",
      400: "#4cb17a",
      500: "#339861", // primary
      600: "#26774b",
      700: "#1a5635",
      800: "#0e3520",
      900: "#03150a",
    },
  },
  styles: {
    global: {
      body: {
        bg: "gray.100",
        color: "gray.800",
      },
    },
  },
});

export default theme;
