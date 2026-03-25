import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Search, MapPin, Calendar, Clock, Users, User, Car } from 'lucide-react';

interface Ride {
  _id: string;
  driverName: string;
  startingLocation: string;
  destination: string;
  date: string;
  time: string;
  availableSeats: number;
}

export default function FindRide() {
  const [rides, setRides] = useState<Ride[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useState({
    startingLocation: '',
    destination: '',
    date: ''
  });

  const fetchRides = async () => {
    setLoading(true);
    try {
      const query = new URLSearchParams(searchParams as any).toString();
      const res = await fetch(`/api/rides?${query}`);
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
    fetchRides();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchRides();
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setSearchParams(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-10">
        <h1 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">Find a Ride</h1>
        <p className="mt-4 text-xl text-gray-500">Search for available rides from your fellow students.</p>
      </div>

      {/* Search Form */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-10">
        <form onSubmit={handleSearch} className="grid grid-cols-1 gap-y-6 sm:grid-cols-4 sm:gap-x-6">
          <div className="sm:col-span-1">
            <label htmlFor="startingLocation" className="block text-sm font-medium text-gray-700">From</label>
            <div className="mt-1 relative rounded-md shadow-sm">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <MapPin className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                name="startingLocation"
                id="startingLocation"
                value={searchParams.startingLocation}
                onChange={handleChange}
                className="focus:ring-indigo-500 focus:border-indigo-500 block w-full pl-10 sm:text-sm border-gray-300 rounded-md py-2 border"
                placeholder="Starting Location"
              />
            </div>
          </div>

          <div className="sm:col-span-1">
            <label htmlFor="destination" className="block text-sm font-medium text-gray-700">To</label>
            <div className="mt-1 relative rounded-md shadow-sm">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <MapPin className="h-5 w-5 text-indigo-400" />
              </div>
              <input
                type="text"
                name="destination"
                id="destination"
                value={searchParams.destination}
                onChange={handleChange}
                className="focus:ring-indigo-500 focus:border-indigo-500 block w-full pl-10 sm:text-sm border-gray-300 rounded-md py-2 border"
                placeholder="Destination"
              />
            </div>
          </div>

          <div className="sm:col-span-1">
            <label htmlFor="date" className="block text-sm font-medium text-gray-700">Date</label>
            <div className="mt-1 relative rounded-md shadow-sm">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Calendar className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="date"
                name="date"
                id="date"
                value={searchParams.date}
                onChange={handleChange}
                className="focus:ring-indigo-500 focus:border-indigo-500 block w-full pl-10 sm:text-sm border-gray-300 rounded-md py-2 border"
              />
            </div>
          </div>

          <div className="sm:col-span-1 flex items-end">
            <button
              type="submit"
              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              <Search className="h-5 w-5 mr-2" />
              Search
            </button>
          </div>
        </form>
      </div>

      {/* Results */}
      {loading ? (
        <div className="flex justify-center items-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        </div>
      ) : rides.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-xl shadow-sm border border-gray-200">
          <Car className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No rides found</h3>
          <p className="mt-1 text-sm text-gray-500">Try adjusting your search filters or check back later.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {rides.map((ride, index) => (
            <motion.div
              key={ride._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -5, boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)" }}
              className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col"
            >
              <div className="p-6 flex-grow">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center">
                    <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-lg">
                      {ride.driverName.charAt(0).toUpperCase()}
                    </div>
                    <div className="ml-3">
                      <p className="text-sm font-medium text-gray-900">{ride.driverName}</p>
                      <p className="text-xs text-gray-500">Driver</p>
                    </div>
                  </div>
                  <div className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full font-semibold flex items-center">
                    <Users className="h-3 w-3 mr-1" />
                    {ride.availableSeats} {ride.availableSeats === 1 ? 'seat' : 'seats'}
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
              
              <div className="bg-gray-50 px-6 py-4 border-t border-gray-100">
                <Link
                  to={`/rides/${ride._id}`}
                  className="w-full flex justify-center items-center text-indigo-600 font-medium hover:text-indigo-800 transition-colors"
                >
                  View Details
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
