import EmailAuth from "@/components/auth/EmailAuth";
import GoogleAuth from "@/components/auth/GoogleAuth";

export default function Login() {
  return (
    <div className="h-screen flex">
      <div className="w-full flex flex-col items-center justify-center px-6">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Corelax Dashboard
          </h1>
          <h2 className="text-gray-600 text-lg">Admin Login</h2>
          <p className="text-gray-500 text-sm mt-2">
            Login to manage your massage chair business
          </p>
        </div>

        <div className="w-full sm:max-w-md flex flex-col gap-6 items-center bg-white p-8 rounded-lg shadow-lg border">
          {/* <GoogleAuth /> */}
          {/* <div className="w-full flex items-center gap-4">
            <hr className="flex-1 border-gray-300" />
            <span className="text-gray-500 text-sm">or</span>
            <hr className="flex-1 border-gray-300" />
          </div> */}
          <EmailAuth />
        </div>
      </div>
    </div>
  );
}
