import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { MapPin, Calendar, Clock, Users, Phone, ArrowLeft, User, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface Ride {
  _id: string;
  driverName: string;
  startingLocation: string;
  destination: string;
  date: string;
  time: string;
  availableSeats: number;
  contact: string;
}

export default function RideDetails() {
  const { id } = useParams<{ id: string }>();
  const [ride, setRide] = useState<Ride | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchRide = async () => {
      try {
        const res = await fetch(`/api/rides/${id}`);
        if (res.ok) {
          const data = await res.json();
          setRide(data);
        } else {
          setError('Ride not found');
        }
      } catch (err) {
        setError('Failed to load ride details');
      } finally {
        setLoading(false);
      }
    };

    fetchRide();
  }, [id]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[calc(100vh-64px)]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (error || !ride) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">{error || 'Ride not found'}</h2>
        <Link to="/find-ride" className="text-indigo-600 hover:text-indigo-800 font-medium">
          &larr; Back to search
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <Link to="/find-ride" className="inline-flex items-center text-sm font-medium text-indigo-600 hover:text-indigo-800 mb-6">
        <ArrowLeft className="h-4 w-4 mr-1" />
        Back to search
      </Link>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden"
      >
        <div className="bg-indigo-600 px-6 py-8 sm:p-10 text-white">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-extrabold">Ride Details</h1>
              <p className="mt-2 text-indigo-100 text-lg">Review the trip information and contact the driver.</p>
            </div>
            <div className="bg-white/20 backdrop-blur-sm rounded-lg px-4 py-2 text-center">
              <span className="block text-2xl font-bold">{ride.availableSeats}</span>
              <span className="text-xs uppercase tracking-wider font-semibold text-indigo-100">Seats Left</span>
            </div>
          </div>
        </div>

        <div className="px-6 py-8 sm:p-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            {/* Trip Info */}
            <div>
              <h3 className="text-lg font-bold text-gray-900 border-b pb-2 mb-6">Trip Information</h3>
              
              <div className="space-y-6">
                <div className="flex items-start">
                  <div className="flex-shrink-0 mt-1">
                    <MapPin className="h-6 w-6 text-gray-400" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">Starting Location</p>
                    <p className="mt-1 text-lg text-gray-900 font-semibold">{ride.startingLocation}</p>
                  </div>
                </div>

                <div className="ml-3 border-l-2 border-dashed border-gray-300 h-8 my-2"></div>

                <div className="flex items-start">
                  <div className="flex-shrink-0 mt-1">
                    <MapPin className="h-6 w-6 text-indigo-500" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">Destination</p>
                    <p className="mt-1 text-lg text-gray-900 font-semibold">{ride.destination}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-6 border-t border-gray-100">
                  <div className="flex items-center">
                    <Calendar className="h-5 w-5 text-gray-400 mr-3" />
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Date</p>
                      <p className="text-sm text-gray-900 font-medium">{new Date(ride.date).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <Clock className="h-5 w-5 text-gray-400 mr-3" />
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Time</p>
                      <p className="text-sm text-gray-900 font-medium">{ride.time}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Driver Info */}
            <div className="bg-gray-50 rounded-xl p-6 border border-gray-100">
              <h3 className="text-lg font-bold text-gray-900 border-b pb-2 mb-6">Driver Information</h3>
              
              <div className="flex items-center mb-6">
                <div className="h-16 w-16 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-2xl shadow-sm">
                  {ride.driverName.charAt(0).toUpperCase()}
                </div>
                <div className="ml-4">
                  <p className="text-xl font-bold text-gray-900">{ride.driverName}</p>
                  <div className="flex items-center mt-1 text-green-600 text-sm font-medium">
                    <ShieldCheck className="h-4 w-4 mr-1" />
                    Verified Student
                  </div>
                </div>
              </div>

              {user ? (
                <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
                  <p className="text-sm font-medium text-gray-500 mb-2 uppercase tracking-wider">Contact Details</p>
                  <div className="flex items-center text-gray-900 font-medium text-lg">
                    <Phone className="h-5 w-5 text-indigo-500 mr-3" />
                    <a href={`tel:${ride.contact}`} className="hover:text-indigo-600 transition-colors">{ride.contact}</a>
                  </div>
                  <div className="mt-4 pt-4 border-t border-gray-100">
                    <a 
                      href={`https://wa.me/${ride.contact.replace(/\D/g, '')}`} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="w-full flex justify-center items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-500 hover:bg-green-600 transition-colors"
                    >
                      Message on WhatsApp
                    </a>
                  </div>
                </div>
              ) : (
                <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm text-center">
                  <User className="h-8 w-8 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-600 mb-4">You must be logged in to view contact details.</p>
                  <button 
                    onClick={() => navigate('/login')}
                    className="inline-flex justify-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700"
                  >
                    Log in to view
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
