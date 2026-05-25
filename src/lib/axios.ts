import axios from "axios";
import { env } from "@/config/env";

const axiosInstance = axios.create({
   baseURL: `${env.NEXT_PUBLIC_BACKEND_URL}/api/v1`,
   headers: {
      "Content-Type": "application/json",
   },
   withCredentials: true,
});

export default axiosInstance;