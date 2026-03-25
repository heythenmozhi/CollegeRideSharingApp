import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Car, LogOut, Menu, X } from 'lucide-react';
import { useState } from 'react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-indigo-600 text-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-2">
              <Car className="h-8 w-8" />
              <span className="font-bold text-xl tracking-tight">CollegeRide</span>
            </Link>
          </div>
          
          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-4">
            <Link to="/find-ride" className="hover:bg-indigo-500 px-3 py-2 rounded-md font-medium transition-colors">Find Ride</Link>
            {user ? (
              <>
                <Link to="/post-ride" className="hover:bg-indigo-500 px-3 py-2 rounded-md font-medium transition-colors">Post Ride</Link>
                <Link to="/my-rides" className="hover:bg-indigo-500 px-3 py-2 rounded-md font-medium transition-colors">My Rides</Link>
                <div className="flex items-center space-x-4 ml-4 border-l border-indigo-400 pl-4">
                  <span className="text-indigo-100 text-sm">Hi, {user.name}</span>
                  <button onClick={handleLogout} className="flex items-center space-x-1 hover:text-indigo-200 transition-colors">
                    <LogOut className="h-5 w-5" />
                    <span>Logout</span>
                  </button>
                </div>
              </>
            ) : (
              <div className="flex space-x-2 ml-4">
                <Link to="/login" className="hover:bg-indigo-500 px-3 py-2 rounded-md font-medium transition-colors">Login</Link>
                <Link to="/register" className="bg-white text-indigo-600 hover:bg-indigo-50 px-4 py-2 rounded-md font-medium transition-colors">Sign Up</Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center">
            <button onClick={() => setIsOpen(!isOpen)} className="text-white hover:text-indigo-200 focus:outline-none">
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden bg-indigo-700">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            <Link to="/find-ride" className="block hover:bg-indigo-600 px-3 py-2 rounded-md font-medium" onClick={() => setIsOpen(false)}>Find Ride</Link>
            {user ? (
              <>
                <Link to="/post-ride" className="block hover:bg-indigo-600 px-3 py-2 rounded-md font-medium" onClick={() => setIsOpen(false)}>Post Ride</Link>
                <Link to="/my-rides" className="block hover:bg-indigo-600 px-3 py-2 rounded-md font-medium" onClick={() => setIsOpen(false)}>My Rides</Link>
                <button onClick={() => { handleLogout(); setIsOpen(false); }} className="w-full text-left flex items-center space-x-2 hover:bg-indigo-600 px-3 py-2 rounded-md font-medium">
                  <LogOut className="h-5 w-5" />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="block hover:bg-indigo-600 px-3 py-2 rounded-md font-medium" onClick={() => setIsOpen(false)}>Login</Link>
                <Link to="/register" className="block hover:bg-indigo-600 px-3 py-2 rounded-md font-medium" onClick={() => setIsOpen(false)}>Sign Up</Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
