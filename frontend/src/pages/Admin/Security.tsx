
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ShieldCheck,
  Lock,
  KeyRound,
  LogOut,
  CheckCircle,
  AlertTriangle,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

function Security() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8">
      <div className="mx-auto max-w-5xl">
        <Link
          to="/admin/dashboard"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-purple-700 hover:text-purple-900"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>

        <div className="mb-8">
          <div className="mb-3 flex items-center gap-3">
            <div className="rounded-xl bg-purple-100 p-3 text-purple-700">
              <ShieldCheck size={28} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Security Centre
              </h1>
              <p className="text-sm text-gray-500">
                Manage your administrator account security.
              </p>
            </div>
          </div>
        </div>

        <div className="mb-6 rounded-xl border border-green-200 bg-green-50 p-5">
          <div className="flex items-start gap-3">
            <CheckCircle className="mt-1 text-green-600" size={22} />
            <div>
              <h2 className="font-semibold text-green-800">
                Administrator access protected
              </h2>
              <p className="mt-1 text-sm text-green-700">
                Appointee uses authentication and administrator-role checks
                to restrict protected admin pages.
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center gap-3">
              <div className="rounded-lg bg-purple-100 p-3 text-purple-700">
                <KeyRound size={22} />
              </div>
              <h2 className="font-semibold text-gray-900">
                Password security
              </h2>
            </div>

            <p className="mb-5 text-sm leading-6 text-gray-600">
              Keep your administrator account secure by using a strong,
              unique password and changing it whenever you suspect it
              may have been exposed.
            </p>

            <Link
              to="/admin/settings"
              className="inline-flex items-center gap-2 rounded-lg bg-purple-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-purple-800"
            >
              <Lock size={16} />
              Manage Password
            </Link>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center gap-3">
              <div className="rounded-lg bg-blue-100 p-3 text-blue-700">
                <ShieldCheck size={22} />
              </div>
              <h2 className="font-semibold text-gray-900">
                Account information
              </h2>
            </div>

            <div className="space-y-3 text-sm">
              <div>
                <p className="text-gray-500">Administrator</p>
                <p className="font-medium text-gray-900">
                  {user?.firstName} {user?.lastName}
                </p>
              </div>

              <div>
                <p className="text-gray-500">Email address</p>
                <p className="font-medium text-gray-900">
                  {user?.email}
                </p>
              </div>

              <div>
                <p className="text-gray-500">Account role</p>
                <p className="font-medium capitalize text-purple-700">
                  {user?.role}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center gap-3">
              <div className="rounded-lg bg-amber-100 p-3 text-amber-700">
                <AlertTriangle size={22} />
              </div>
              <h2 className="font-semibold text-gray-900">
                Security recommendations
              </h2>
            </div>

            <ul className="space-y-3 text-sm text-gray-600">
              <li>• Never share your administrator password.</li>
              <li>• Use a strong, unique password.</li>
              <li>• Always log out on shared computers.</li>
              <li>• Keep your browser and device updated.</li>
              <li>• Never share your login verification details.</li>
            </ul>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center gap-3">
              <div className="rounded-lg bg-red-100 p-3 text-red-700">
                <LogOut size={22} />
              </div>
              <h2 className="font-semibold text-gray-900">
                End your session
              </h2>
            </div>

            <p className="mb-5 text-sm leading-6 text-gray-600">
              Log out of your administrator account when you have finished
              managing the platform, especially on a shared device.
            </p>

            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-red-700"
            >
              <LogOut size={16} />
              Log Out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Security;
