import React, { useState } from 'react';
import {
  Calendar,
  Plus,
  Trash2,
  Edit3,
  Clock,
  MapPin,
  Video,
  CheckCircle2,
  AlertCircle,
  X,
  Search,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Appointment } from '../types';

export const AppointmentManager: React.FC = () => {
  const { appointments, addAppointment, updateAppointment, deleteAppointment, t } = useApp();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAppt, setEditingAppt] = useState<Appointment | null>(null);
  const [activeTab, setActiveTab] = useState<'upcoming' | 'completed' | 'cancelled' | 'all'>('upcoming');
  const [searchQuery, setSearchQuery] = useState('');

  // Form state
  const [doctor, setDoctor] = useState('');
  const [specialty, setSpecialty] = useState('Cardiology');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [time, setTime] = useState('10:00');
  const [location, setLocation] = useState('Medical Center Suite 402');
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState<'upcoming' | 'completed' | 'cancelled'>('upcoming');
  const [formError, setFormError] = useState<string | null>(null);

  const openAddModal = () => {
    setEditingAppt(null);
    setDoctor('');
    setSpecialty('General Practice');
    setDate(new Date().toISOString().split('T')[0]);
    setTime('10:00');
    setLocation('Health Clinic Suite 200');
    setNotes('');
    setStatus('upcoming');
    setFormError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (appt: Appointment) => {
    setEditingAppt(appt);
    setDoctor(appt.doctor);
    setSpecialty(appt.specialty);
    setDate(appt.date);
    setTime(appt.time);
    setLocation(appt.location);
    setNotes(appt.notes || '');
    setStatus(appt.status);
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!doctor.trim()) {
      setFormError('Provider or Doctor name is required.');
      return;
    }
    if (!date) {
      setFormError('Appointment date is required.');
      return;
    }

    if (editingAppt) {
      await updateAppointment(editingAppt.id, {
        doctor,
        specialty,
        date,
        time,
        location,
        notes,
        status,
      });
    } else {
      await addAppointment({
        doctor,
        specialty,
        date,
        time,
        location,
        notes,
        status,
      });
    }

    setIsModalOpen(false);
  };

  const filteredAppts = appointments.filter((a) => {
    const matchesSearch =
      a.doctor.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.specialty.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.location.toLowerCase().includes(searchQuery.toLowerCase());

    if (activeTab === 'upcoming') return matchesSearch && a.status === 'upcoming';
    if (activeTab === 'completed') return matchesSearch && a.status === 'completed';
    if (activeTab === 'cancelled') return matchesSearch && a.status === 'cancelled';
    return matchesSearch;
  });

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{t.appointments}</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage upcoming consultations, follow-ups, and past clinical visits.
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="bg-[#0D9488] hover:bg-[#0F766E] text-white font-semibold px-4 py-2.5 rounded-xl text-xs flex items-center space-x-2 shadow-md transition shrink-0"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>{t.addAppointment}</span>
        </button>
      </div>

      {/* Tabs and Search */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search provider, specialty, or clinic location..."
            className="w-full text-xs pl-9 pr-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:outline-none bg-slate-50/50"
          />
        </div>

        <div className="flex items-center space-x-1.5 w-full sm:w-auto">
          <button
            onClick={() => setActiveTab('upcoming')}
            className={`text-xs px-3 py-1.5 rounded-lg font-medium transition ${
              activeTab === 'upcoming'
                ? 'bg-blue-600 text-white font-bold shadow-sm'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Upcoming ({appointments.filter((a) => a.status === 'upcoming').length})
          </button>
          <button
            onClick={() => setActiveTab('completed')}
            className={`text-xs px-3 py-1.5 rounded-lg font-medium transition ${
              activeTab === 'completed'
                ? 'bg-emerald-700 text-white font-bold shadow-sm'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Completed ({appointments.filter((a) => a.status === 'completed').length})
          </button>
          <button
            onClick={() => setActiveTab('all')}
            className={`text-xs px-3 py-1.5 rounded-lg font-medium transition ${
              activeTab === 'all'
                ? 'bg-[#0A192F] text-white font-bold shadow-sm'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            All ({appointments.length})
          </button>
        </div>
      </div>

      {/* Appointment List */}
      {filteredAppts.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 shadow-sm">
          <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800">{t.noUpcomingAppointments}</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
            {searchQuery
              ? 'No appointments found matching your search.'
              : 'Keep all your clinical consultations organized. Add your upcoming appointments.'}
          </p>
          <button
            onClick={openAddModal}
            className="mt-4 bg-teal-50 hover:bg-teal-100 text-teal-800 font-semibold px-4 py-2 rounded-xl text-xs transition"
          >
            {t.addAppointment}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredAppts.map((appt) => (
            <div
              key={appt.id}
              className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm hover:shadow-md transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-blue-50 text-blue-800 border border-blue-200">
                    {appt.specialty}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      appt.status === 'upcoming'
                        ? 'bg-blue-100 text-blue-800'
                        : appt.status === 'completed'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {appt.status.toUpperCase()}
                  </span>
                </div>

                <h3 className="font-bold text-slate-900 text-base">{appt.doctor}</h3>

                <div className="mt-3 space-y-1.5 text-xs text-slate-600">
                  <p className="flex items-center space-x-2">
                    <Calendar className="w-3.5 h-3.5 text-teal-600" />
                    <span><strong className="text-slate-700">Date:</strong> {appt.date}</span>
                  </p>
                  <p className="flex items-center space-x-2">
                    <Clock className="w-3.5 h-3.5 text-teal-600" />
                    <span><strong className="text-slate-700">Time:</strong> {appt.time}</span>
                  </p>
                  <p className="flex items-center space-x-2">
                    <MapPin className="w-3.5 h-3.5 text-teal-600" />
                    <span className="truncate"><strong className="text-slate-700">Location:</strong> {appt.location}</span>
                  </p>
                </div>

                {appt.notes && (
                  <p className="text-xs text-slate-600 mt-3 p-2 rounded-xl bg-slate-50 border border-slate-100 italic">
                    "{appt.notes}"
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between pt-4 mt-4 border-t border-slate-100">
                <button
                  onClick={() => deleteAppointment(appt.id)}
                  className="text-slate-400 hover:text-rose-600 p-1.5 rounded-lg hover:bg-rose-50 transition"
                  title="Delete Appointment"
                >
                  <Trash2 className="w-4 h-4" />
                </button>

                <div className="flex items-center space-x-1.5">
                  {appt.status === 'upcoming' && (
                    <button
                      onClick={() => updateAppointment(appt.id, { status: 'completed' })}
                      className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1 transition"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Complete</span>
                    </button>
                  )}
                  <button
                    onClick={() => openEditModal(appt)}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center space-x-1 transition"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-[#0A192F] text-white p-5 px-6 flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center space-x-3">
                <div className="p-2 rounded-xl bg-blue-500/20 text-blue-400 border border-blue-500/30">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white">
                    {editingAppt ? 'Edit Appointment' : 'Schedule Appointment'}
                  </h2>
                  <p className="text-xs text-slate-300">Set date, doctor, and clinic details</p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4">
              {formError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center space-x-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Doctor / Healthcare Provider *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Dr. Robert Chen, Cardiology"
                  value={doctor}
                  onChange={(e) => setDoctor(e.target.value)}
                  className="w-full p-2.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Specialty
                  </label>
                  <select
                    value={specialty}
                    onChange={(e) => setSpecialty(e.target.value)}
                    className="w-full p-2.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:outline-none bg-white"
                  >
                    <option value="Cardiology">Cardiology</option>
                    <option value="Endocrinology">Endocrinology</option>
                    <option value="General Practice">General Practice</option>
                    <option value="Neurology">Neurology</option>
                    <option value="Oncology">Oncology</option>
                    <option value="Ophthalmology">Ophthalmology</option>
                    <option value="Orthopedics">Orthopedics</option>
                    <option value="Pulmonology">Pulmonology</option>
                    <option value="Dermatology">Dermatology</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
                  <select
                    value={status}
                    onChange={(e: any) => setStatus(e.target.value)}
                    className="w-full p-2.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:outline-none bg-white"
                  >
                    <option value="upcoming">Upcoming</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Date *</label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full p-2.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Time</label>
                  <input
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full p-2.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Location / Clinic Address / Telehealth link
                </label>
                <input
                  type="text"
                  placeholder="e.g. Memorial Health Clinic, Suite 400"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full p-2.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Notes / Preparation (e.g. 12-hr Fasting)
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Bring latest blood pressure log. Fast for 12 hours before visit."
                  rows={2}
                  className="w-full p-2.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-[#0D9488] hover:bg-[#0F766E] text-white font-semibold px-5 py-2.5 rounded-xl text-xs shadow-md transition"
                >
                  {editingAppt ? 'Save Changes' : 'Schedule Appointment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
