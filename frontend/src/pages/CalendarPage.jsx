import { useState, useEffect } from "react";
import { Calendar, momentLocalizer } from "react-big-calendar";
import moment from "moment";
import "react-big-calendar/lib/css/react-big-calendar.css";
import api from "../services/api";
import { useSettings } from "../context/SettingsContext";

const localizer = momentLocalizer(moment);

export default function CalendarPage() {
  const { t } = useSettings();
  const [events, setEvents] = useState([]);
  const [view, setView] = useState("month");
  const [date, setDate] = useState(new Date());
  const [showModal, setShowModal] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [newEvent, setNewEvent] = useState({
    title: "",
    start_datetime: "",
    end_datetime: "",
    color: "#667eea",
  });

  // Charger les événements au montage et quand la date change
  useEffect(() => {
    const fetchData = async () => {
      try {
        const start = moment(date).startOf("month").format("YYYY-MM-DD");
        const end = moment(date).endOf("month").format("YYYY-MM-DD");
        const res = await api.get(`/calendar/events?start=${start}&end=${end}`);
        
        const formattedEvents = res.data.map((event) => ({
          ...event,
          start: new Date(event.start_datetime),
          end: event.end_datetime ? new Date(event.end_datetime) : new Date(event.start_datetime),
          title: event.title,
        }));
        
        setEvents(formattedEvents);
      } catch (err) {
        console.error(t('calendar.load_error'), err);
      }
    };

    fetchData();
  }, [date]);

  // Ajouter un nouvel événement
  const handleAddEvent = async () => {
    try {
      await api.post("/calendar/events", {
        title: newEvent.title,
        start_datetime: newEvent.start_datetime,
        end_datetime: newEvent.end_datetime,
        color: newEvent.color,
      });
      setShowModal(false);
      setNewEvent({ title: "", start_datetime: "", end_datetime: "", color: "#667eea" });
      
      // Recharger les événements
      const start = moment(date).startOf("month").format("YYYY-MM-DD");
      const end = moment(date).endOf("month").format("YYYY-MM-DD");
      const res = await api.get(`/calendar/events?start=${start}&end=${end}`);
      const formattedEvents = res.data.map((event) => ({
        ...event,
        start: new Date(event.start_datetime),
        end: event.end_datetime ? new Date(event.end_datetime) : new Date(event.start_datetime),
        title: event.title,
      }));
      setEvents(formattedEvents);
    } catch (err) {
      console.error(t('calendar.create_error'), err);
    }
  };

  // Modifier un événement (glisser-déposer ou redimensionner)
  const handleEventDrop = async ({ event, start, end }) => {
    try {
      await api.put(`/calendar/events/${event.id}`, {
        start_datetime: start.toISOString(),
        end_datetime: end.toISOString(),
      });
      
      // Recharger les événements
      const startDate = moment(date).startOf("month").format("YYYY-MM-DD");
      const endDate = moment(date).endOf("month").format("YYYY-MM-DD");
      const res = await api.get(`/calendar/events?start=${startDate}&end=${endDate}`);
      const formattedEvents = res.data.map((e) => ({
        ...e,
        start: new Date(e.start_datetime),
        end: e.end_datetime ? new Date(e.end_datetime) : new Date(e.start_datetime),
        title: e.title,
      }));
      setEvents(formattedEvents);
    } catch (err) {
      console.error(t('calendar.update_error'), err);
    }
  };

  // Supprimer un événement
  const handleEventDelete = async (event) => {
    if (window.confirm(t('calendar.delete_confirm').replace('{title}', event.title))) {
      try {
        await api.delete(`/calendar/events/${event.id}`);
        
        // Recharger les événements
        const startDate = moment(date).startOf("month").format("YYYY-MM-DD");
        const endDate = moment(date).endOf("month").format("YYYY-MM-DD");
        const res = await api.get(`/calendar/events?start=${startDate}&end=${endDate}`);
        const formattedEvents = res.data.map((e) => ({
          ...e,
          start: new Date(e.start_datetime),
          end: e.end_datetime ? new Date(e.end_datetime) : new Date(e.start_datetime),
          title: e.title,
        }));
        setEvents(formattedEvents);
      } catch (err) {
        console.error(t('calendar.delete_error'), err);
      }
    }
  };

  // Style des événements
  const eventStyleGetter = (event) => {
    const backgroundColor = event.color || "#667eea";
    return {
      style: {
        backgroundColor,
        borderRadius: "4px",
        opacity: 0.9,
        color: "white",
        border: "none",
        display: "block",
      },
    };
  };

  // Créer un événement en cliquant sur un créneau
  const handleSelectSlot = ({ start, end }) => {
    setNewEvent({
      ...newEvent,
      start_datetime: moment(start).format("YYYY-MM-DDTHH:mm"),
      end_datetime: moment(end).format("YYYY-MM-DDTHH:mm"),
    });
    setShowModal(true);
  };

  return (
    <div className="calendar-page">
      <div className="calendar-header">
        <h1>{t('calendar.title')}</h1>
        <div className="calendar-header-right">
          <button className="btn-new-event" onClick={() => {
            const now = new Date();
            setNewEvent({
              title: "",
              start_datetime: moment(now).format("YYYY-MM-DDTHH:mm"),
              end_datetime: moment(now).add(1, "hour").format("YYYY-MM-DDTHH:mm"),
              color: "#667eea",
            });
            setShowModal(true);
          }}>
            {t('calendar.new_event')}
          </button>
          <div className="calendar-controls">
            <button onClick={() => setView("month")} className={view === "month" ? "active" : ""}>
              {t('calendar.month_view')}
            </button>
            <button onClick={() => setView("week")} className={view === "week" ? "active" : ""}>
              {t('calendar.week_view')}
            </button>
            <button onClick={() => setView("day")} className={view === "day" ? "active" : ""}>
              {t('calendar.day_view')}
            </button>
          </div>
        </div>
      </div>

      <div className="calendar-container">
        <Calendar
          localizer={localizer}
          events={events}
          startAccessor="start"
          endAccessor="end"
          style={{ height: 600 }}
          view={view}
          onView={setView}
          date={date}
          onNavigate={setDate}
          onEventDrop={handleEventDrop}
          onEventResize={handleEventDrop}
          onSelectSlot={handleSelectSlot}
          onSelectEvent={(event) => setSelectedEvent(event)}
          selectable
          resizable
          eventPropGetter={eventStyleGetter}
        />
      </div>

      {/* Modal pour ajouter un événement */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content modal-meeting" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{t('calendar.new_meeting')}</h2>
              <button className="close-modal" onClick={() => setShowModal(false)}>×</button>
            </div>
            <form onSubmit={(e) => { e.preventDefault(); handleAddEvent(); }}>
              <div className="form-group">
                <label>{t('calendar.subject')}</label>
                <input
                  type="text"
                  value={newEvent.title}
                  onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                  placeholder={t('calendar.title_placeholder')}
                  required
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>{t('calendar.start')}</label>
                  <input
                    type="datetime-local"
                    value={newEvent.start_datetime}
                    onChange={(e) => setNewEvent({ ...newEvent, start_datetime: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>{t('calendar.end')}</label>
                  <input
                    type="datetime-local"
                    value={newEvent.end_datetime}
                    onChange={(e) => setNewEvent({ ...newEvent, end_datetime: e.target.value })}
                  />
                </div>
              </div>
              <div className="form-group">
                <label>{t('calendar.color')}</label>
                <div className="color-picker">
                  <button type="button" className={`color-btn ${newEvent.color === '#667eea' ? 'active' : ''}`} style={{background: '#667eea'}} onClick={() => setNewEvent({...newEvent, color: '#667eea'})}></button>
                  <button type="button" className={`color-btn ${newEvent.color === '#28a745' ? 'active' : ''}`} style={{background: '#28a745'}} onClick={() => setNewEvent({...newEvent, color: '#28a745'})}></button>
                  <button type="button" className={`color-btn ${newEvent.color === '#dc3545' ? 'active' : ''}`} style={{background: '#dc3545'}} onClick={() => setNewEvent({...newEvent, color: '#dc3545'})}></button>
                  <button type="button" className={`color-btn ${newEvent.color === '#ffc107' ? 'active' : ''}`} style={{background: '#ffc107'}} onClick={() => setNewEvent({...newEvent, color: '#ffc107'})}></button>
                  <button type="button" className={`color-btn ${newEvent.color === '#17a2b8' ? 'active' : ''}`} style={{background: '#17a2b8'}} onClick={() => setNewEvent({...newEvent, color: '#17a2b8'})}></button>
                </div>
              </div>
              <div className="modal-buttons">
                <button type="submit" className="btn-primary">{t('calendar.create')}</button>
                <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>
                  {t('calendar.cancel')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal pour voir les détails d'un événement */}
      {selectedEvent && (
        <div className="modal-overlay" onClick={() => setSelectedEvent(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>{selectedEvent.title}</h2>
            <p>
              <strong>{t('calendar.start_label')}:</strong> {moment(selectedEvent.start).format("DD/MM/YYYY HH:mm")}
            </p>
            {selectedEvent.end && (
              <p>
                <strong>{t('calendar.end_label')}:</strong> {moment(selectedEvent.end).format("DD/MM/YYYY HH:mm")}
              </p>
            )}
            <div className="modal-buttons">
              <button className="btn-danger" onClick={() => { handleEventDelete(selectedEvent); setSelectedEvent(null); }}>
                {t('calendar.delete')}
              </button>
              <button className="btn-secondary" onClick={() => setSelectedEvent(null)}>
                {t('calendar.close')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
