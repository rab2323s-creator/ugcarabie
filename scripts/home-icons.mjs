const icons = {
  "ArrowLeft": "<path d=\"m12 19-7-7 7-7M19 12H5\"/>",
  "ArrowUpLeft": "<path d=\"M7 17V7h10M17 17 7 7\"/>",
  "Play": "<polygon points=\"6 3 20 12 6 21 6 3\"/>",
  "Search": "<circle cx=\"11\" cy=\"11\" r=\"8\"/><path d=\"m21 21-4.3-4.3\"/>",
  "CheckCircle2": "<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"m9 12 2 2 4-4\"/>",
  "Sparkles": "<path d=\"m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5L12 2zM5 3v4M3 5h4M19 17v4M17 19h4\"/>",
  "Camera": "<path d=\"M14.4 4H9.6L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z\"/><circle cx=\"12\" cy=\"13\" r=\"3\"/>",
  "BriefcaseBusiness": "<path d=\"M12 12h.01M16 6V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2M22 13a18 18 0 0 1-20 0\"/><rect width=\"20\" height=\"14\" x=\"2\" y=\"6\" rx=\"2\"/>",
  "MousePointer2": "<path d=\"m4 4 7.07 17 2.51-7.39L21 11.07z\"/>",
  "Send": "<path d=\"m22 2-7 20-4-9-9-4 20-7ZM22 2 11 13\"/>",
  "Users": "<path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75\"/><circle cx=\"9\" cy=\"7\" r=\"4\"/>",
  "Video": "<path d=\"m16 13 5 3V8l-5 3\"/><rect x=\"3\" y=\"6\" width=\"13\" height=\"12\" rx=\"2\"/>",
  "Menu": "<path d=\"M4 6h16M4 12h16M4 18h16\"/>",
  "X": "<path d=\"m18 6-12 12M6 6l12 12\"/>",
  "MapPin": "<path d=\"M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z\"/><circle cx=\"12\" cy=\"10\" r=\"3\"/>",
  "Wallet": "<path d=\"M20 8V6a2 2 0 0 0-2-2H5a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h13a2 2 0 0 0 2-2v-2M22 10v4a2 2 0 0 1-2 2h-4a4 4 0 0 1 0-8h4a2 2 0 0 1 2 2ZM16 12h.01\"/>",
  "Clock3": "<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 6v6h4\"/>",
  "LayoutDashboard": "<rect x=\"3\" y=\"3\" width=\"7\" height=\"9\" rx=\"1\"/><rect x=\"14\" y=\"3\" width=\"7\" height=\"5\" rx=\"1\"/><rect x=\"14\" y=\"12\" width=\"7\" height=\"9\" rx=\"1\"/><rect x=\"3\" y=\"16\" width=\"7\" height=\"5\" rx=\"1\"/>",
  "LogOut": "<path d=\"m16 17 5-5-5-5M21 12H9M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4\"/>",
  "Image": "<rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2\"/><circle cx=\"8.5\" cy=\"8.5\" r=\"1.5\"/><path d=\"m21 15-5-5L5 21\"/>"
}
export function icon(name,size=24,fill='none'){if(!icons[name])throw Error(name);return '<svg xmlns="http://www.w3.org/2000/svg" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="'+fill+'" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-'+name.replace(/([a-z0-9])([A-Z])/g,'$1-$2').toLowerCase()+'" aria-hidden="true">'+icons[name]+'</svg>'}
