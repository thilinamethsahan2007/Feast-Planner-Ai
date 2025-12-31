import React from 'react';
import { TimelineEvent } from '../types';
import { Clock, Check, Utensils } from 'lucide-react';

interface TimelineProps {
  events: TimelineEvent[];
}

const Timeline: React.FC<TimelineProps> = ({ events }) => {
  return (
    <div className="max-w-3xl mx-auto py-8">
      <div className="text-center mb-12">
        <h2 className="text-3xl font-serif font-bold text-stone-900 mb-2">Preparation Schedule</h2>
        <p className="text-stone-500">A step-by-step guide to bringing your feast to the table.</p>
      </div>

      <div className="relative pl-6 sm:pl-0">
        {/* Central Line for Desktop, Left line for Mobile */}
        <div className="absolute left-6 sm:left-1/2 top-0 bottom-0 w-px bg-emerald-200 transform sm:-translate-x-1/2"></div>

        <div className="space-y-12">
          {events.map((event, idx) => {
            // Alternating sides for desktop
            const isLeft = idx % 2 === 0;
            
            return (
                <div key={idx} className={`relative flex flex-col sm:flex-row items-center w-full group ${isLeft ? '' : 'sm:flex-row-reverse'}`}>
                    
                    {/* Content Box */}
                    <div className="w-full sm:w-1/2 pl-12 sm:pl-0 sm:pr-12 sm:text-right group-odd:sm:text-right group-even:sm:text-left">
                        <div className={`relative ${isLeft ? 'sm:pr-8' : 'sm:pl-8 sm:text-left'}`}>
                            <div className="mb-2">
                                <span className="inline-block px-3 py-1 bg-stone-100 text-stone-600 border border-stone-200 text-xs font-bold uppercase tracking-wider rounded-full shadow-sm">
                                    {event.timeOffset}
                                </span>
                            </div>
                            <h3 className="text-lg font-bold text-stone-800 mb-2 group-hover:text-emerald-700 transition-colors">
                                {event.task}
                            </h3>
                            <p className="text-stone-500 text-sm leading-relaxed mb-3 bg-white p-4 rounded-xl border border-stone-100 shadow-sm inline-block mx-auto sm:mx-0 max-w-sm">
                                {event.details}
                            </p>
                            
                            {event.relatedDish && (
                                <div className={`flex items-center text-xs text-emerald-600 font-medium ${isLeft ? 'sm:justify-end' : 'sm:justify-start'}`}>
                                    <Utensils className="w-3 h-3 mr-1.5" />
                                    {event.relatedDish}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Center Dot */}
                    <div className="absolute left-6 sm:left-1/2 w-4 h-4 bg-white border-4 border-emerald-500 rounded-full transform -translate-x-1/2 z-10 shadow-sm group-hover:scale-125 group-hover:border-emerald-600 transition-all"></div>
                    
                    {/* Spacer for the other side */}
                    <div className="w-full sm:w-1/2 hidden sm:block"></div>
                </div>
            );
          })}

          {/* Finish Line */}
          <div className="relative flex justify-center pt-8">
            <div className="relative z-10 bg-emerald-600 text-white px-8 py-3 rounded-full shadow-lg flex items-center gap-2 font-bold animate-slide-up">
                <Check className="w-5 h-5" />
                Feast Ready!
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Timeline;