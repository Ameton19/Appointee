
import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  User,
  Lock,
  ShieldCheck,
  LogOut,
  Save,
  Eye,
  EyeOff,
} from "lucide-react";

import api from "../../services/api";
import { useAuth, type User as AuthUser } from "../../context/AuthContext";

function AdminSettings() {
  const { user, updateUser, logout } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState({
    firstName: "",
    lastName: "",
    email: "",
  });

  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [loadingProfile, setLoadingProfile] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  const [profileMessage, setProfileMessage] = useState("");
  const [profileError, setProfileError] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  // Load administrator profile
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await api.get("/auth/profile");

        setProfile({
          firstName: response.data.user.firstName || "",
          lastName: response.data.user.lastName || "",
          email: response.data.user.email || "",
        });
      } catch (error: any) {
        setProfileError(
          error.response?.data?.message || "Unable to load your profile."
        );
      } finally {
        setLoadingProfile(false);
      }
    };

    fetchProfile();
  }, []);

  // Update administrator profile
  const handleProfileUpdate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setProfileMessage("");
    setProfileError("");
    setSavingProfile(true);

    try {
      const response = await api.patch("/auth/profile", profile);

      updateUser(response.data.user as AuthUser);

      setProfileMessage("Your profile has been updated successfully.");
    } catch (error: any) {
      setProfileError(
        error.response?.data?.message || "Unable to update your profile."
      );
    } finally {
      setSavingProfile(false);
    }
  };

  // Change administrator password
  const handlePasswordChange = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setPasswordMessage("");
    setPasswordError("");

    if (passwords.newPassword !== passwords.confirmPassword) {
      setPasswordError("Your new passwords do not match.");
      return;
    }

    if (passwords.newPassword.length < 8) {
      setPasswordError("Your new password must contain at least 8 characters.");
      return;
    }

    setChangingPassword(true);

    try {
      const response = await api.patch("/auth/change-password", {
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });

      setPasswordMessage(
        response.data.message || "Password changed successfully."
      );

      setPasswords({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (error: any) {
      setPasswordError(
        error.response?.data?.message || "Unable to change your password."
      );
    } finally {
      setChangingPassword(false);
    }
  };

  // Log out administrator
  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-purple-500 focus:ring-2 focus:ring-purple-100";

  const sectionClass =
    "rounded-2xl border border-gray-100 bg-white p-6 shadow-sm";

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 md:px-8">
      <div className="mx-auto max-w-5xl">

        {/* Header */}
        <div className="mb-8">
          <Link
            to="/admin/dashboard"
            className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-purple-700"
          >
            <ArrowLeft size={17} />
            Back to Dashboard
          </Link>

          <h1 className="text-3xl font-bold text-gray-900">
            Admin Settings
          </h1>

          <p className="mt-2 text-gray-500">
            Manage your administrator account and security preferences.
          </p>
        </div>

        {/* Administrator Information */}
        <div className="mb-8 rounded-2xl bg-purple-700 p-6 text-white shadow-sm">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white/20">
              <User size={28} />
            </div>

            <div>
              <h2 className="text-xl font-semibold">
                {user?.firstName} {user?.lastName}
              </h2>

              <p className="text-sm text-purple-100">
                {user?.email}
              </p>

              <span className="mt-2 inline-block rounded-full bg-white/20 px-3 py-1 text-xs font-medium">
                Administrator
              </span>
            </div>
          </div>
        </div>

        {/* Profile Settings */}
        <section className={`${sectionClass} mb-6`}>
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-purple-100 p-3 text-purple-700">
              <User size={22} />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                Profile Information
              </h2>
              <p className="text-sm text-gray-500">
                Update your administrator details.
              </p>
            </div>
          </div>

          {loadingProfile ? (
            <p className="text-sm text-gray-500">Loading profile...</p>
          ) : (
            <form onSubmit={handleProfileUpdate} className="space-y-5">
              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    First Name
                  </label>
                  <input
                    type="text"
                    required
                    className={inputClass}
                    value={profile.firstName}
                    onChange={(event) =>
                      setProfile({
                        ...profile,
                        firstName: event.target.value,
                      })
                    }
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Last Name
                  </label>
                  <input
                    type="text"
                    required
                    className={inputClass}
                    value={profile.lastName}
                    onChange={(event) =>
                      setProfile({
                        ...profile,
                        lastName: event.target.value,
                      })
                    }
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  className={inputClass}
                  value={profile.email}
                  onChange={(event) =>
                    setProfile({
                      ...profile,
                      email: event.target.value,
                    })
                  }
                />
              </div>

              {profileMessage && (
                <p className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
                  {profileMessage}
                </p>
              )}

              {profileError && (
                <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                  {profileError}
                </p>
              )}

              <button
                type="submit"
                disabled={savingProfile}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-purple-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-purple-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Save size={17} />
                {savingProfile ? "Saving..." : "Save Changes"}
              </button>
            </form>
          )}
        </section>

        {/* Password Settings */}
        <section className={`${sectionClass} mb-6`}>
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-purple-100 p-3 text-purple-700">
              <Lock size={22} />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                Change Password
              </h2>
              <p className="text-sm text-gray-500">
                Keep your administrator account secure.
              </p>
            </div>
          </div>

          <form onSubmit={handlePasswordChange} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Current Password
              </label>

              <div className="relative">
                <input
                  type={showCurrentPassword ? "text" : "password"}
                  required
                  className={`${inputClass} pr-12`}
                  value={passwords.currentPassword}
                  onChange={(event) =>
                    setPasswords({
                      ...passwords,
                      currentPassword: event.target.value,
                    })
                  }
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowCurrentPassword(!showCurrentPassword)
                  }
                  className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer text-gray-400"
                  aria-label="Toggle current password visibility"
                >
                  {showCurrentPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                New Password
              </label>

              <div className="relative">
                <input
                  type={showNewPassword ? "text" : "password"}
                  required
                  minLength={8}
                  className={`${inputClass} pr-12`}
                  value={passwords.newPassword}
                  onChange={(event) =>
                    setPasswords({
                      ...passwords,
                      newPassword: event.target.value,
                    })
                  }
                />

                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer text-gray-400"
                  aria-label="Toggle new password visibility"
                >
                  {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Confirm New Password
              </label>

              <input
                type="password"
                required
                minLength={8}
                className={inputClass}
                value={passwords.confirmPassword}
                onChange={(event) =>
                  setPasswords({
                    ...passwords,
                    confirmPassword: event.target.value,
                  })
                }
              />
            </div>

            {passwordMessage && (
              <p className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
                {passwordMessage}
              </p>
            )}

            {passwordError && (
              <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                {passwordError}
              </p>
            )}

            <button
              type="submit"
              disabled={changingPassword}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-purple-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-purple-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Lock size={17} />
              {changingPassword ? "Updating..." : "Update Password"}
            </button>
          </form>
        </section>

        {/* Account Security */}
        <section className={`${sectionClass} mb-6`}>
          <div className="flex items-start gap-4">
            <div className="rounded-xl bg-green-100 p-3 text-green-700">
              <ShieldCheck size={23} />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                Account Security
              </h2>

              <p className="mt-2 text-sm leading-6 text-gray-500">
                Your administrator routes are protected by authentication
                and role-based access control. Always keep your password
                private and use a strong password.
              </p>
            </div>
          </div>
        </section>

        {/* Logout */}
        <section className={`${sectionClass} mb-8`}>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                Sign Out
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Securely sign out of your administrator account.
              </p>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-red-200 px-5 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50"
            >
              <LogOut size={17} />
              Log Out
            </button>
          </div>
        </section>

      </div>
    </div>
  );
}

export default AdminSettings;
