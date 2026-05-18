import express from "express"
import { loginAdmin } from "../controllers/admincontroller.js"
import { logoutAdmin } from "../middleware/authmiddleware.js";

const router = express.Router()


router.post("/login", loginAdmin);
router.post("/logout", logoutAdmin)

export default router;