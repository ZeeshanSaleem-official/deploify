import axios from "axios";
import { useAuthStore } from "@/zustand/auth.store";
import { env } from "@/config/env";

const axiosInstance = axios.create({
   baseURL: `${env.NEXT_PUBLIC_BACKEND_URL}/api/v1`,
   headers: {
      "Content-Type": "application/json",
   },
   withCredentials: true,
});

axiosInstance.interceptors.request.use((config) => {

   const { accessToken } = useAuthStore.getState();
   if (accessToken)
      config.headers.Authorization = `Bearer ${accessToken}`;
   return config;

}, (error) => { return Promise.reject(error); }
);

axiosInstance.interceptors.response.use((response) => { return response; },

   async (error) => {

      const originalRequest = error.config;
      const { setAccessToken, setIsAuthenticated } = useAuthStore.getState();

      const isRefreshRequest = originalRequest.url?.includes("/auth/refresh");

      if (error.response?.status === 401 && !originalRequest._retry && !isRefreshRequest) {
         originalRequest._retry = true;

         try {
            const refreshResponse = await axiosInstance.post('/auth/refresh');

            const newAccessToken = refreshResponse.data.data?.accessToken;
            setAccessToken(newAccessToken);

            originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
            return axiosInstance(originalRequest);
         }
         catch (refreshError) {
            setAccessToken(null);
            setIsAuthenticated(false);
            return Promise.reject(refreshError);
         }
      }
      return Promise.reject(error);
   }
);

export default axiosInstance;