import "./styles/main.css";
import "./styles/header.css";
import "./styles/footer.css";
import { DashboardController } from "./controllers/DashboardController";

// Initialize the dashboard when DOM is loaded
window.addEventListener("DOMContentLoaded", () => {
  new DashboardController();
});
