import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'motion/react';
import { MapPin, Calendar, Clock, Users, Trash2, Edit, Car } from 'lucide-react';

interface Ride {
  _id: string;
  startingLocation: string;
  destination: string;
  date: string;
  time: string;
  availableSeats: number;
}

export default function MyRides() {
  const [rides, setRides] = useState<Ride[]>([]);
  const [loading, setLoading] = useState(true);
  const { token } = useAuth();

  const fetchMyRides = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/rides/me', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setRides(data);
      }
    } catch (error) {
      console.error('Failed to fetch rides', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyRides();
  }, [token]);

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this ride?')) return;
    
    try {
      const res = await fetch(`/api/rides/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setRides(rides.filter(ride => ride._id !== id));
      }
    } catch (error) {
      console.error('Failed to delete ride', error);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex justify-between items-center mb-10">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">My Rides</h1>
          <p className="mt-2 text-xl text-gray-500">Manage the rides you've posted.</p>
        </div>
        <Link
          to="/post-ride"
          className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700"
        >
          <Car className="h-5 w-5 mr-2" />
          Post New Ride
        </Link>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        </div>
      ) : rides.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-xl shadow-sm border border-gray-200">
          <Car className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No rides posted</h3>
          <p className="mt-1 text-sm text-gray-500">Get started by posting your first ride.</p>
          <div className="mt-6">
            <Link
              to="/post-ride"
              className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
            >
              Post a Ride
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {rides.map((ride, index) => (
            <motion.div
              key={ride._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col"
            >
              <div className="p-6 flex-grow">
                <div className="flex justify-between items-start mb-4">
                  <div className="bg-indigo-100 text-indigo-800 text-xs px-2 py-1 rounded-full font-semibold flex items-center">
                    <Users className="h-3 w-3 mr-1" />
                    {ride.availableSeats} {ride.availableSeats === 1 ? 'seat' : 'seats'}
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleDelete(ride._id)}
                      className="text-red-500 hover:text-red-700 p-1 rounded-full hover:bg-red-50 transition-colors"
                      title="Delete Ride"
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-start">
                    <MapPin className="h-5 w-5 text-gray-400 mt-0.5 mr-2 flex-shrink-0" />
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold">From</p>
                      <p className="text-sm text-gray-900 font-medium">{ride.startingLocation}</p>
                    </div>
                  </div>
                  
                  <div className="ml-2.5 border-l-2 border-dashed border-gray-300 h-4 my-1"></div>

                  <div className="flex items-start">
                    <MapPin className="h-5 w-5 text-indigo-500 mt-0.5 mr-2 flex-shrink-0" />
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold">To</p>
                      <p className="text-sm text-gray-900 font-medium">{ride.destination}</p>
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-gray-100 flex justify-between text-sm text-gray-500">
                  <div className="flex items-center">
                    <Calendar className="h-4 w-4 mr-1 text-gray-400" />
                    {new Date(ride.date).toLocaleDateString()}
                  </div>
                  <div className="flex items-center">
                    <Clock className="h-4 w-4 mr-1 text-gray-400" />
                    {ride.time}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
