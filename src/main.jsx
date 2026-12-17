import ReactDOM from "react-dom/client";
import { Provider } from "react-redux";
import { BrowserRouter } from "react-router-dom";
import { makeStore, loadState } from "./store/index.js";
import App from "./App.jsx";
import "./App.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <Provider store={makeStore(loadState())}>
    <BrowserRouter><App /></BrowserRouter>
  </Provider>
);
