import React, { useState } from "react";
import PropTypes from "prop-types";
import { LogOut, User } from "lucide-react";

const ProfileMenu = ({ username, onLogout }) => {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
  
      <button
        onClick={() => setOpen((prev) => !prev)}
        className="w-12 h-12 rounded-full bg-purple-500 flex items-center justify-center text-white font-bold text-lg shadow-lg hover:scale-105 transition-transform"
      >
        {username?.charAt(0).toUpperCase() || "U"}
      </button>

      {open && (
        <div className="absolute mt-2 w-40 bg-white rounded-lg shadow-lg overflow-hidden border border-gray-200">
          <button
            className="flex items-center w-full px-4 py-2 text-gray-700 hover:bg-gray-100"
            onClick={() => {
              setOpen(false);
              alert(`Viewing profile of ${username}`);
            }}
          >
            <User className="w-4 h-4 mr-2" /> View Profile
          </button>
          <button
            className="flex items-center w-full px-4 py-2 text-red-600 hover:bg-gray-100"
            onClick={() => {
              setOpen(false);
              onLogout();
            }}
          >
            <LogOut className="w-4 h-4 mr-2" /> Logout
          </button>
        </div>
      )}
    </div>
  );
};

ProfileMenu.propTypes = {
  username: PropTypes.string.isRequired,
  onLogout: PropTypes.func.isRequired,
};

export default ProfileMenu;
