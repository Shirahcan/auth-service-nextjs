'use client';

import { useState, useEffect, useRef } from 'react';

export interface LogEvent {
  id: string;
  timestamp: Date;
  type: string;
  payload: any;
  direction: 'incoming' | 'outgoing';
}

interface EventLoggerProps {
  maxEvents?: number;
}

/**
 * Real-time event logger for PostMessage communication
 * Displays all events between the iframe and parent window
 */
export function EventLogger({ maxEvents = 100 }: EventLoggerProps) {
  const [events, setEvents] = useState<LogEvent[]>([]);
  const [filter, setFilter] = useState<string>('');
  const [isPaused, setIsPaused] = useState(false);
  const logEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isPaused) {
      // logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [events, isPaused]);

  // Listen for PostMessage events (this is a placeholder - in real use, connect to PostMessageClient)
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (isPaused) return;

      const newEvent: LogEvent = {
        id: `${Date.now()}-${Math.random()}`,
        timestamp: new Date(),
        type: event.data?.type || 'UNKNOWN',
        payload: event.data?.payload,
        direction: 'incoming',
      };

      setEvents((prev) => {
        const updated = [...prev, newEvent];
        return updated.slice(-maxEvents);
      });
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [isPaused, maxEvents]);

  const filteredEvents = filter
    ? events.filter((e) => e.type.toLowerCase().includes(filter.toLowerCase()))
    : events;

  const clearLogs = () => setEvents([]);

  const getEventColor = (type: string) => {
    if (type.includes('ERROR') || type.includes('UNAUTHORIZED')) return 'text-red-400';
    if (type.includes('SESSION') || type.includes('ACCOUNT')) return 'text-green-400';
    if (type.includes('READY') || type.includes('HANDSHAKE')) return 'text-blue-400';
    if (type.includes('CONFIRM') || type.includes('PROMPT') || type.includes('ALERT')) return 'text-yellow-400';
    if (type.includes('RESIZE') || type.includes('SIZE')) return 'text-purple-400';
    return 'text-gray-400';
  };

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-3">
        <h3 className="section-title mb-0">Event Log</h3>
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Filter events..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="input text-sm w-48"
          />
          <button
            onClick={() => setIsPaused(!isPaused)}
            className={isPaused ? 'btn-warning btn' : 'btn-secondary btn'}
          >
            {isPaused ? 'Resume' : 'Pause'}
          </button>
          <button onClick={clearLogs} className="btn-secondary btn">
            Clear
          </button>
        </div>
      </div>

      <div className="event-log">
        {filteredEvents.length === 0 ? (
          <div className="text-gray-500 text-center py-8">
            {isPaused ? 'Logging paused' : 'No events yet. Events will appear here in real-time.'}
          </div>
        ) : (
          <div className="space-y-2">
            {filteredEvents.map((event) => (
              <div key={event.id} className="border-b border-gray-700 pb-2">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-gray-500 text-xs">
                    {event.timestamp.toLocaleTimeString()}.{event.timestamp.getMilliseconds()}
                  </span>
                  <span className={`font-semibold ${getEventColor(event.type)}`}>
                    {event.type}
                  </span>
                  <span className="text-xs text-gray-600">
                    ({event.direction})
                  </span>
                </div>
                {event.payload && (
                  <pre className="text-xs text-gray-400 whitespace-pre-wrap break-all">
                    {JSON.stringify(event.payload, null, 2)}
                  </pre>
                )}
              </div>
            ))}
            <div ref={logEndRef} />
          </div>
        )}
      </div>

      <div className="mt-2 text-xs text-gray-500">
        {filteredEvents.length} event{filteredEvents.length !== 1 ? 's' : ''}
        {filter && ` (filtered from ${events.length})`}
      </div>
    </div>
  );
}
