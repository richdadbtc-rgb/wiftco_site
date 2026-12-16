import type {CSSProperties} from 'react';
const paths:Record<string,string>={
  dashboard:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  users:'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M16 3a4 4 0 0 1 0 8 M22 21v-2a4 4 0 0 0-3-3.87 M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
  wallet:'M20 8V5a2 2 0 0 0-2-2H5a3 3 0 0 0 0 6h15v12H5a3 3 0 0 1-3-3V6 M16 13h6v4h-6z',
  support:'M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z M8 11h.01 M12 11h.01 M16 11h.01',
  mail:'M3 5h18v14H3z M3 6l9 7 9-7',
  transactions:'M4 7h16 M16 3l4 4-4 4 M20 17H4 M8 13l-4 4 4 4',
  search:'M21 21l-5-5 M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',
  check:'M5 12l4 4L19 6', refresh:'M20 7v5h-5 M4 17v-5h5 M6 6a8 8 0 0 1 13 2 M18 18A8 8 0 0 1 5 16',
  send:'M22 2 9 15 M22 2l-7 20-4-9-9-4 20-7Z', back:'M19 12H5 M12 19l-7-7 7-7',
  arrow:'M5 12h14 M12 5l7 7-7 7', shield:'M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z M9 12l2 2 4-4',
  activity:'M3 12h4l3-9 4 18 3-9h4', menu:'M3 6h18 M3 12h18 M3 18h18',
};
export default function AdminIcon({name,style}:{name:string;style?:CSSProperties}){return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="admin-icon" style={style}><path d={paths[name]||paths.dashboard}/></svg>}
