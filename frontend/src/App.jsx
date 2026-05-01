import React, { useEffect } from "react";
import { BrowserRouter } from "react-router-dom";
import { Provider } from "react-redux";
import { ThemeProvider } from "@mui/material/styles";
import { CssBaseline } from "@mui/material";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import store from "./app/store";
import theme from "./theme/muiTheme";
import AppRouter from "./routes/AppRouter";

const App = () => {
  return (
    <Provider store={store}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <BrowserRouter>
          <AppRouter />
        </BrowserRouter>
        <ToastContainer
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          pauseOnHover
          draggable
          theme="light"
          toastStyle={{
            borderRadius: "12px",
            fontFamily: "'Inter', sans-serif",
            fontSize: "14px",
            boxShadow: "0 8px 30px rgba(0,0,0,0.12)",
          }}
        />
      </ThemeProvider>
    </Provider>
  );
};

export default App;
