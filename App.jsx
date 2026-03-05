import { useState, useEffect, useRef } from "react";

async function searchItunes(query) {
  if (!query || query.length < 2) return [];
  // Try direct first (works when deployed), fall back to proxy for preview
  const direct = `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&media=music&entity=song&limit=10`;
  const proxied = `https://corsproxy.io/?${encodeURIComponent(direct)}`;
  
  let data = null;
  for (const url of [direct, proxied]) {
    try {
      const res = await fetch(url, { method: "GET" });
      if (!res.ok) continue;
      data = await res.json();
      if (data.results) break;
    } catch(e) { continue; }
  }
  
  if (!data || !data.results) throw new Error("Could not reach iTunes API");
  
  return data.results.filter(t => t.kind === "song").map(t => ({
    id: "it-" + t.trackId,
    title: t.trackName,
    artist: t.artistName,
    album: t.collectionName,
    duration: msToMin(t.trackTimeMillis || 0),
    albumArt: t.artworkUrl100 ? t.artworkUrl100.replace("100x100bb", "300x300bb") : null,
    previewUrl: t.previewUrl || null
  }));
}

function msToMin(ms) {
  const s = Math.floor(ms / 1000);
  return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
}

const TRACK_DB = [
  // Pop
  { id:"t1",   title:"Espresso",                    artist:"Sabrina Carpenter",               album:"Short n' Sweet",          duration:"2:55" },
  { id:"t2",   title:"Vampire",                     artist:"Olivia Rodrigo",                  album:"GUTS",                    duration:"3:39" },
  { id:"t3",   title:"Cruel Summer",                artist:"Taylor Swift",                    album:"Lover",                   duration:"2:58" },
  { id:"t4",   title:"Anti-Hero",                   artist:"Taylor Swift",                    album:"Midnights",               duration:"3:20" },
  { id:"t5",   title:"Shake It Off",                artist:"Taylor Swift",                    album:"1989",                    duration:"3:39" },
  { id:"t6",   title:"As It Was",                   artist:"Harry Styles",                    album:"Harry's House",           duration:"2:37" },
  { id:"t7",   title:"Watermelon Sugar",            artist:"Harry Styles",                    album:"Fine Line",               duration:"2:54" },
  { id:"t8",   title:"Flowers",                     artist:"Miley Cyrus",                     album:"Endless Summer Vacation", duration:"3:20" },
  { id:"t9",   title:"Good 4 U",                    artist:"Olivia Rodrigo",                  album:"SOUR",                    duration:"2:58" },
  { id:"t10",  title:"drivers license",             artist:"Olivia Rodrigo",                  album:"SOUR",                    duration:"4:02" },
  { id:"t11",  title:"Easy On Me",                  artist:"Adele",                           album:"30",                      duration:"3:44" },
  { id:"t12",  title:"Rolling in the Deep",         artist:"Adele",                           album:"21",                      duration:"3:48" },
  { id:"t13",  title:"Someone Like You",            artist:"Adele",                           album:"21",                      duration:"4:45" },
  { id:"t14",  title:"Unholy",                      artist:"Sam Smith ft. Kim Petras",        album:"Gloria",                  duration:"2:37" },
  { id:"t15",  title:"Stay With Me",                artist:"Sam Smith",                       album:"In the Lonely Hour",      duration:"2:52" },
  { id:"t16",  title:"Shivers",                     artist:"Ed Sheeran",                      album:"=",                       duration:"3:27" },
  { id:"t17",  title:"Shape of You",                artist:"Ed Sheeran",                      album:"÷",                       duration:"3:53" },
  { id:"t18",  title:"Bad Habits",                  artist:"Ed Sheeran",                      album:"=",                       duration:"3:51" },
  { id:"t19",  title:"Thinking Out Loud",           artist:"Ed Sheeran",                      album:"x",                       duration:"4:41" },
  { id:"t20",  title:"Levitating",                  artist:"Dua Lipa",                        album:"Future Nostalgia",        duration:"3:23" },
  { id:"t21",  title:"Don't Start Now",             artist:"Dua Lipa",                        album:"Future Nostalgia",        duration:"3:03" },
  { id:"t22",  title:"Physical",                    artist:"Dua Lipa",                        album:"Future Nostalgia",        duration:"3:13" },
  { id:"t23",  title:"Dance The Night",             artist:"Dua Lipa",                        album:"Barbie Soundtrack",       duration:"2:57" },
  { id:"t24",  title:"About Damn Time",             artist:"Lizzo",                           album:"Special",                 duration:"3:13" },
  { id:"t25",  title:"Juice",                       artist:"Lizzo",                           album:"Cuz I Love You",          duration:"2:58" },
  { id:"t26",  title:"Permission to Dance",         artist:"BTS",                             album:"Butter",                  duration:"3:17" },
  { id:"t27",  title:"Dynamite",                    artist:"BTS",                             album:"BE",                      duration:"3:19" },

  // R&B / Soul
  { id:"t28",  title:"Snooze",                      artist:"SZA",                             album:"SOS",                     duration:"3:21" },
  { id:"t29",  title:"Kill Bill",                   artist:"SZA",                             album:"SOS",                     duration:"2:33" },
  { id:"t30",  title:"Good Days",                   artist:"SZA",                             album:"Good Days",               duration:"4:39" },
  { id:"t31",  title:"Woman",                       artist:"Doja Cat",                        album:"Planet Her",              duration:"2:52" },
  { id:"t32",  title:"Kiss Me More",                artist:"Doja Cat ft. SZA",                album:"Planet Her",              duration:"3:29" },
  { id:"t33",  title:"Say So",                      artist:"Doja Cat",                        album:"Hot Pink",                duration:"3:57" },
  { id:"t34",  title:"Peaches",                     artist:"Justin Bieber ft. Daniel Caesar", album:"Justice",                 duration:"3:18" },
  { id:"t35",  title:"Stay",                        artist:"The Kid LAROI & Justin Bieber",   album:"F*CK LOVE 3",             duration:"2:21" },
  { id:"t36",  title:"Love Yourself",               artist:"Justin Bieber",                   album:"Purpose",                 duration:"3:52" },
  { id:"t37",  title:"After Hours",                 artist:"The Weeknd",                      album:"After Hours",             duration:"6:01" },
  { id:"t38",  title:"Blinding Lights",             artist:"The Weeknd",                      album:"After Hours",             duration:"3:20" },
  { id:"t39",  title:"Save Your Tears",             artist:"The Weeknd",                      album:"After Hours",             duration:"3:35" },
  { id:"t40",  title:"Starboy",                     artist:"The Weeknd ft. Daft Punk",        album:"Starboy",                 duration:"3:50" },
  { id:"t41",  title:"Die For You",                 artist:"The Weeknd",                      album:"Starboy",                 duration:"4:20" },
  { id:"t42",  title:"essence",                     artist:"Wizkid ft. Tems",                 album:"Made in Lagos",           duration:"4:24" },
  { id:"t43",  title:"Free Mind",                   artist:"Tems",                            album:"If Orange Was a Place",   duration:"3:34" },
  { id:"t44",  title:"CUFF IT",                     artist:"Beyoncé",                         album:"Renaissance",             duration:"3:44" },
  { id:"t45",  title:"BREAK MY SOUL",               artist:"Beyoncé",                         album:"Renaissance",             duration:"4:38" },
  { id:"t46",  title:"Crazy in Love",               artist:"Beyoncé ft. Jay-Z",               album:"Dangerously in Love",     duration:"3:56" },
  { id:"t47",  title:"Halo",                        artist:"Beyoncé",                         album:"I Am... Sasha Fierce",    duration:"4:21" },

  // Hip-Hop / Rap
  { id:"t48",  title:"CARNIVAL",                    artist:"¥$, Kanye West & Ty Dolla $ign",  album:"Vultures 1",              duration:"3:12" },
  { id:"t49",  title:"fukumean",                    artist:"Gunna",                           album:"a Gift & a Curse",        duration:"2:28" },
  { id:"t50",  title:"Industry Baby",               artist:"Lil Nas X ft. Jack Harlow",       album:"MONTERO",                 duration:"3:32" },
  { id:"t51",  title:"montero (Call Me By Your Name)", artist:"Lil Nas X",                   album:"MONTERO",                 duration:"2:17" },
  { id:"t52",  title:"God Did",                     artist:"DJ Khaled ft. Drake & Lil Baby",  album:"God Did",                 duration:"8:10" },
  { id:"t53",  title:"Rich Flex",                   artist:"Drake & 21 Savage",               album:"Her Loss",                duration:"4:04" },
  { id:"t54",  title:"Jimmy Cooks",                 artist:"Drake ft. 21 Savage",             album:"Honestly, Nevermind",     duration:"4:37" },
  { id:"t55",  title:"Middle Child",                artist:"J. Cole",                         album:"Middle Child",            duration:"3:30" },
  { id:"t56",  title:"Power Trip",                  artist:"J. Cole ft. Miguel",              album:"Born Sinner",             duration:"4:19" },
  { id:"t57",  title:"Bad and Boujee",              artist:"Migos ft. Lil Uzi Vert",          album:"Culture",                 duration:"5:43" },
  { id:"t58",  title:"Rockstar",                    artist:"Post Malone ft. 21 Savage",       album:"beerbongs & bentleys",    duration:"3:39" },
  { id:"t59",  title:"Congratulations",             artist:"Post Malone ft. Quavo",           album:"Stoney",                  duration:"3:37" },
  { id:"t60",  title:"Sunflower",                   artist:"Post Malone & Swae Lee",          album:"Spider-Man: Into the Spider-Verse", duration:"2:38" },
  { id:"t61",  title:"SICKO MODE",                  artist:"Travis Scott",                    album:"Astroworld",              duration:"5:12" },
  { id:"t62",  title:"Goosebumps",                  artist:"Travis Scott ft. Kendrick Lamar", album:"Birds in the Trap Sing McKnight", duration:"5:02" },
  { id:"t63",  title:"Not Like Us",                 artist:"Kendrick Lamar",                  album:"Not Like Us",             duration:"4:34" },
  { id:"t64",  title:"HUMBLE.",                     artist:"Kendrick Lamar",                  album:"DAMN.",                   duration:"2:57" },

  // Dance / Electronic
  { id:"t65",  title:"Get Lucky",                   artist:"Daft Punk ft. Pharrell Williams", album:"Random Access Memories",  duration:"6:09" },
  { id:"t66",  title:"Lose Yourself to Dance",      artist:"Daft Punk ft. Pharrell Williams", album:"Random Access Memories",  duration:"5:54" },
  { id:"t67",  title:"One More Time",               artist:"Daft Punk",                       album:"Discovery",               duration:"5:20" },
  { id:"t68",  title:"Around the World",            artist:"Daft Punk",                       album:"Homework",                duration:"7:09" },
  { id:"t69",  title:"Heat Waves",                  artist:"Glass Animals",                   album:"Dreamland",               duration:"3:59" },
  { id:"t70",  title:"Bad Habit",                   artist:"Steve Lacy",                      album:"Gemini Rights",           duration:"3:52" },
  { id:"t71",  title:"Titanium",                    artist:"David Guetta ft. Sia",            album:"Nothing but the Beat",    duration:"4:05" },
  { id:"t72",  title:"Cheap Thrills",               artist:"Sia",                             album:"This Is Acting",          duration:"3:30" },
  { id:"t73",  title:"Waterfall",                   artist:"Atlantic Connection",             album:"Innerspace",              duration:"5:41" },
  { id:"t74",  title:"Rather Be",                   artist:"Clean Bandit ft. Jess Glynne",    album:"New Eyes",                duration:"4:08" },
  { id:"t75",  title:"Rockabye",                    artist:"Clean Bandit ft. Sean Paul & Anne-Marie", album:"What Is Love?",  duration:"4:11" },
  { id:"t76",  title:"STAY",                        artist:"Zedd & Alessia Cara",             album:"Single",                  duration:"3:24" },
  { id:"t77",  title:"The Middle",                  artist:"Zedd, Maren Morris & Grey",       album:"Single",                  duration:"3:24" },
  { id:"t78",  title:"Clarity",                     artist:"Zedd ft. Foxes",                  album:"Clarity",                 duration:"4:00" },

  // Classics / Timeless
  { id:"t79",  title:"Superstition",                artist:"Stevie Wonder",                   album:"Talking Book",            duration:"4:26" },
  { id:"t80",  title:"September",                   artist:"Earth, Wind & Fire",              album:"The Best of EWF Vol. 1",  duration:"3:35" },
  { id:"t81",  title:"Let's Groove",                artist:"Earth, Wind & Fire",              album:"Raise!",                  duration:"5:17" },
  { id:"t82",  title:"I Will Survive",              artist:"Gloria Gaynor",                   album:"Love Tracks",             duration:"5:11" },
  { id:"t83",  title:"Dancing Queen",               artist:"ABBA",                            album:"Arrival",                 duration:"3:51" },
  { id:"t84",  title:"Gimme! Gimme! Gimme!",        artist:"ABBA",                            album:"Super Trouper",           duration:"4:47" },
  { id:"t85",  title:"Uptown Funk",                 artist:"Mark Ronson ft. Bruno Mars",      album:"Uptown Special",          duration:"4:30" },
  { id:"t86",  title:"24K Magic",                   artist:"Bruno Mars",                      album:"24K Magic",               duration:"3:46" },
  { id:"t87",  title:"Locked Out of Heaven",        artist:"Bruno Mars",                      album:"Unorthodox Jukebox",      duration:"3:53" },
  { id:"t88",  title:"Treasure",                    artist:"Bruno Mars",                      album:"Unorthodox Jukebox",      duration:"2:59" },
  { id:"t89",  title:"That's What I Like",          artist:"Bruno Mars",                      album:"24K Magic",               duration:"3:26" },
  { id:"t90",  title:"Happy",                       artist:"Pharrell Williams",               album:"Girl",                    duration:"3:53" },
  { id:"t91",  title:"Get Lucky (ft. Pharrell)",    artist:"Daft Punk",                       album:"Random Access Memories",  duration:"4:08" },
  { id:"t92",  title:"Billie Jean",                 artist:"Michael Jackson",                 album:"Thriller",                duration:"4:54" },
  { id:"t93",  title:"Beat It",                     artist:"Michael Jackson",                 album:"Thriller",                duration:"4:18" },
  { id:"t94",  title:"Don't Stop Me Now",           artist:"Queen",                           album:"Jazz",                    duration:"3:29" },
  { id:"t95",  title:"Bohemian Rhapsody",           artist:"Queen",                           album:"A Night at the Opera",    duration:"5:55" },

  // Afrobeats / Dancehall
  { id:"t96",  title:"Love Nwantiti",               artist:"CKay",                            album:"Girlfriend",              duration:"2:11" },
  { id:"t97",  title:"Ye",                          artist:"Burna Boy",                       album:"Outside",                 duration:"3:29" },
  { id:"t98",  title:"Last Last",                   artist:"Burna Boy",                       album:"Love Damini",             duration:"3:46" },
  { id:"t99",  title:"Temperatures",               artist:"Sean Paul",                       album:"Dutty Rock",              duration:"3:19" },
  { id:"t100", title:"One Dance",                   artist:"Drake ft. WizKid & Kyla",         album:"Views",                   duration:"2:53" },
  { id:"t101", title:"Positions",                   artist:"Ariana Grande",                   album:"Positions",               duration:"2:52" },
  { id:"t102", title:"7 rings",                     artist:"Ariana Grande",                   album:"thank u, next",           duration:"2:58" },
  { id:"t103", title:"thank u, next",               artist:"Ariana Grande",                   album:"thank u, next",           duration:"3:27" },
  { id:"t104", title:"Break Free",                  artist:"Ariana Grande ft. Zedd",          album:"My Everything",           duration:"3:27" },
  { id:"t105", title:"Butter",                      artist:"BTS",                             album:"Butter",                  duration:"2:44" },
  { id:"t106", title:"Pink + White",                artist:"Frank Ocean",                     album:"Blonde",                  duration:"3:06" },
  { id:"t107", title:"Nights",                      artist:"Frank Ocean",                     album:"Blonde",                  duration:"5:07" },
  { id:"t108", title:"Redbone",                     artist:"Childish Gambino",                album:"Awaken, My Love!",        duration:"5:26" },
  { id:"t109", title:"This Is America",             artist:"Childish Gambino",                album:"Single",                  duration:"3:44" },
  { id:"t110", title:"Location",                    artist:"Khalid",                          album:"American Teen",           duration:"3:51" },
  { id:"t111", title:"Talk",                        artist:"Khalid ft. Disclosure",           album:"Free Spirit",             duration:"3:30" },
  { id:"t112", title:"Loyalty",                     artist:"Kendrick Lamar ft. Rihanna",      album:"DAMN.",                   duration:"3:47" },
  { id:"t113", title:"We Found Love",               artist:"Rihanna ft. Calvin Harris",       album:"Talk That Talk",          duration:"3:36" },
  { id:"t114", title:"Umbrella",                    artist:"Rihanna",                         album:"Good Girl Gone Bad",      duration:"4:36" },
  { id:"t115", title:"Work",                        artist:"Rihanna ft. Drake",               album:"Anti",                    duration:"3:39" },
];


const INIT_TRACKS = [
  { id:1, title:"Espresso",        artist:"Sabrina Carpenter",              votes:24, suggestedBy:"maya.wav",    dbId:"t1"  },
  { id:2, title:"CARNIVAL",        artist:"¥$, Kanye West & Ty Dolla $ign", votes:18, suggestedBy:"zxcvbn99",   dbId:"t2"  },
  { id:3, title:"fukumean",        artist:"Gunna",                          votes:14, suggestedBy:"ravegirlxo", dbId:"t3"  },
  { id:4, title:"Snooze",          artist:"SZA",                            votes:11, suggestedBy:"lofijunkie", dbId:"t4"  },
  { id:5, title:"Vampire",         artist:"Olivia Rodrigo",                 votes:8,  suggestedBy:"crybaby444", dbId:"t5"  },
];

const EVENTS = {
  "GROOVE24": { name:"Saturday Night Groove", dj:"DJ Vinyl Sol",  venue:"The Loft",  date:"Sat, Mar 8" },
  "BASS99":   { name:"Bass & Beats Night",    dj:"DJ Frequency",  venue:"Club Nova", date:"Fri, Mar 7" },
};

const REACTION_EMOJIS = ["🔥","💃","🎵","🙌","❤️","⚡","🎶","👏","😍","🥳"];

const INIT_MESSAGES = [
  { id:1, user:"ravegirlxo",  text:"this set is 🔥🔥🔥",        time:"22:14", reactions:{"🔥":5,"💃":2} },
  { id:2, user:"lofijunkie",  text:"need some SZA rn please!!",  time:"22:15", reactions:{"❤️":3} },
  { id:3, user:"zxcvbn99",    text:"dj playing bangers tonight", time:"22:17", reactions:{"🙌":4,"🎵":1} },
  { id:4, user:"maya.wav",    text:"espresso better come on 👀", time:"22:19", reactions:{"😍":6} },
];

// ── CSS ───────────────────────────────────────────────────────────────────────


const SUPABASE_URL = "https://wywxmpgbjglkbtqmbylo.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind5d3htcGdiamdsa2J0cW1ieWxvIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3MjU4MTM3NCwiZXhwIjoyMDg4MTU3Mzc0fQ.l8jigFNAAwDg4s7pbMPkf_yzLwmb1Futdnu8RQPPrKo";
const sb = async (path, opts={}) => {
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
      headers: { "apikey":SUPABASE_KEY, "Authorization":`Bearer ${SUPABASE_KEY}`, "Content-Type":"application/json", "Prefer":"return=representation", ...opts.headers },
      ...opts
    });
    if (!r.ok) return null;
    const txt = await r.text();
    return txt ? JSON.parse(txt) : null;
  } catch(e) { return null; }
};

const _DJ_RAW = "data:image/jpeg;base64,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";

export default function DJApp() {
  const DJ_PHOTO = _DJ_RAW;
  const [showSplash, setShowSplash] = useState(true);
  const [splashExit, setSplashExit] = useState(false);
  const [lightMode, setLightMode]   = useState(false);
  const [view, setView]             = useState("home");
  const [tab, setTab]               = useState("home");
  const [currentEvent, setCurrentEvent] = useState(null);
  const [eventCode, setEventCode]   = useState("");
  const [tracks, setTracks]         = useState(INIT_TRACKS);
  const [votedTracks, setVotedTracks] = useState(new Set());
  const [djPassword, setDjPassword] = useState("");
  const [djName, setDjName]         = useState("");
  const [error, setError]           = useState("");
  const [loading, setLoading]       = useState(false);
  const [handle, setHandle]         = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchMode, setSearchMode] = useState("spotify"); // "spotify" | "library"
  const [spotifyResults, setSpotifyResults] = useState([]);
  const [spotifyLoading, setSpotifyLoading] = useState(false);
  const [spotifyError, setSpotifyError] = useState("");
  const spotifyTimer = useRef(null);
  const [selectedTrack, setSelectedTrack] = useState(null);
  const [queuedTracks, setQueuedTracks] = useState([]);
  const [messages, setMessages]     = useState(INIT_MESSAGES);
  const [chatInput, setChatInput]   = useState("");
  const [showEmoji, setShowEmoji]   = useState(false);
  const [unreadChat, setUnreadChat] = useState(0);
  const [reactedMsgs, setReactedMsgs] = useState({});
  const [toast, setToast]           = useState(null);
  const [playingTrack, setPlayingTrack] = useState(null);
  const [guestNotif, setGuestNotif] = useState(null);
  const [notifExit, setNotifExit]   = useState(false);
  const [tipAmt, setTipAmt]         = useState(null);
  const [tipSent, setTipSent]       = useState(false);
  const [tipTotal, setTipTotal]     = useState(0);
  const [tipFill, setTipFill]       = useState(0);
  const [reqCount, setReqCount]     = useState(0);
  const [showQR, setShowQR]         = useState(false);
  const [guestName]                 = useState("guest_"+Math.random().toString(36).slice(2,7));
  const [approvedTracks, setApprovedTracks] = useState(new Set([1,2,3,4,5]));
  const chatEndRef = useRef(null);

  // Splash
  useEffect(()=>{
    const t1 = setTimeout(()=>setSplashExit(true), 2700);
    const t2 = setTimeout(()=>setShowSplash(false), 3200);
    return ()=>{ clearTimeout(t1); clearTimeout(t2); };
  },[]);

  // Chat scroll
  useEffect(()=>{ if(tab==="chat") chatEndRef.current?.scrollIntoView({behavior:"smooth"}); },[messages,tab]);
  useEffect(()=>{ if(tab==="chat") setUnreadChat(0); },[tab]);

  const showToast = (msg) => { setToast(msg); setTimeout(()=>setToast(null),2800); };

  const showGuestNotif = (track) => {
    setNotifExit(false);
    setGuestNotif(track);
    setTimeout(()=>setNotifExit(true), 4500);
    setTimeout(()=>setGuestNotif(null), 5000);
    if("Notification" in window && Notification.permission==="granted")
      new Notification("🎵 Now Playing", { body:`${track.title} — ${track.artist}` });
  };

  useEffect(() => {
    if (searchMode !== "spotify" || searchQuery.length < 2) { setSpotifyResults([]); return; }
    clearTimeout(spotifyTimer.current);
    spotifyTimer.current = setTimeout(async () => {
      setSpotifyLoading(true);
      setSpotifyError("");
      try {
        const results = await searchItunes(searchQuery);
        setSpotifyResults(results);
      } catch(e) {
        setSpotifyResults([]);
        setSpotifyError("Search failed: " + (e.message || "unknown error"));
      }
      setSpotifyLoading(false);
    }, 400);
    return () => clearTimeout(spotifyTimer.current);
  }, [searchQuery, searchMode]);

  const joinEvent = async () => {
    setLoading(true); setError("");
    const code = eventCode.trim().toUpperCase();
    const ev = EVENTS[code];
    if (!ev) { setError("Event not found. Try GROOVE24 or BASS99"); setLoading(false); return; }
    setCurrentEvent({...ev, code});
    setTracks(INIT_TRACKS);
    setView("guest-home"); setTab("home");
    setLoading(false);
  };

  const vote = (id) => {
    if(votedTracks.has(id)) return;
    setVotedTracks(p=>new Set([...p,id]));
    setTracks(p=>p.map(t=>t.id===id?{...t,votes:t.votes+1}:t));
    showToast("✓ vote counted!");
  };

  const submitTracks = async () => {
    if(!handle.trim()){ setError("Enter your handle"); return; }
    if(!queuedTracks.length){ setError("Add at least one track"); return; }
    setLoading(true);
    const newTracks = queuedTracks.map((t,i)=>({
      id: tracks.length+i+1+Date.now(),
      title:t.title, artist:t.artist,
      votes:0, suggestedBy:handle.trim()
    }));
    setTracks(p=>[...p,...newTracks]);
    setReqCount(c=>c+queuedTracks.length);
    setQueuedTracks([]); setSelectedTrack(null); setSearchQuery(""); setSpotifyResults([]);
    showToast(`✓ ${newTracks.length} track${newTracks.length>1?"s":""} queued!`);
    setView("guest-home"); setTab("tracks");
    setLoading(false);
  };

  const sendMessage = () => {
    if(!chatInput.trim()) return;
    const msg = { id:Date.now(), user:handle||guestName, text:chatInput.trim(),
      time:new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}), reactions:{} };
    setMessages(p=>[...p,msg]);
    setChatInput("");
    setUnreadChat(u=>tab==="chat"?0:u+1);
  };

  const addReaction = (msgId, emoji) => {
    const key = `${msgId}-${emoji}`;
    if(reactedMsgs[key]) return;
    setReactedMsgs(p=>({...p,[key]:true}));
    setMessages(p=>p.map(m=>m.id===msgId?{...m,reactions:{...m.reactions,[emoji]:(m.reactions[emoji]||0)+1}}:m));
  };

  const djLogin = async () => {
    setLoading(true); setError("");
    if(djPassword==="dj1234"){ setCurrentEvent({name:"Saturday Night Groove",dj:"DJ Suukz",venue:"The Loft",date:"Sat, Mar 8",code:"GROOVE24"}); setView("dj-dashboard"); }
    else { setError("Wrong password. Try: dj1234"); }
    setLoading(false);
  };

  const sorted = [...tracks].sort((a,b)=>b.votes-a.votes);
  const inEvent = view==="guest-home"||view==="guest-suggest";

  const searchResults = searchQuery.length>1
    ? TRACK_DB.filter(t=> t.title.toLowerCase().includes(searchQuery.toLowerCase()) || t.artist.toLowerCase().includes(searchQuery.toLowerCase())).slice(0,8)
    : [];

  const makeQR = (code) => {
    const cells = [];
    const seed = code.split("").reduce((a,c)=>a+c.charCodeAt(0),0);
    for(let i=0;i<441;i++){
      const r=Math.floor(i/21), c=i%21;
      const edge=(r<3&&c<3)||(r<3&&c>17)||(r>17&&c<3);
      const inner=(r>=1&&r<=3&&c>=1&&c<=3)||(r>=1&&r<=3&&c>=18&&c<=20)||(r>=18&&r<=20&&c>=1&&c<=3);
      const dark=edge?!inner:(((seed*1103515245+i*214013+2531011)>>>0)%100)>45;
      cells.push(dark);
    }
    return cells;
  };

  const css = `
    @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=Syne+Mono&display=swap');
    *,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
    :root {
      --bg:#060612; --text:#f0f0ff; --muted:rgba(240,240,255,.45);
      --accent:#0ff0b3; --a2:#7B2FFF; --a3:#FF2D78; --a4:#00C2FF;
      --glass:rgba(255,255,255,.06); --glass-b:rgba(255,255,255,.09);
    }
    .light-mode {
      --bg:#f0f0ff; --text:#1a1040; --muted:rgba(26,16,64,.45);
      --glass:rgba(255,255,255,.65); --glass-b:rgba(100,80,200,.15);
    }
    body{background:var(--bg);color:var(--text);font-family:'Syne',sans-serif;overflow:hidden;}
    .app{position:relative;height:100dvh;width:100%;max-width:430px;margin:0 auto;overflow:hidden;background:var(--bg);display:flex;flex-direction:column;}
    .light-mode .app{background:var(--bg);}

    /* Orbs */
    .orb{position:absolute;border-radius:50%;pointer-events:none;filter:blur(60px);}
    .orb1{width:280px;height:280px;top:-80px;right:-80px;background:radial-gradient(circle,rgba(123,47,255,.35),transparent 70%);animation:drift1 12s ease-in-out infinite;}
    .orb2{width:220px;height:220px;bottom:100px;left:-60px;background:radial-gradient(circle,rgba(255,45,120,.25),transparent 70%);animation:drift2 15s ease-in-out infinite;}
    .orb3{width:200px;height:200px;top:40%;right:-40px;background:radial-gradient(circle,rgba(15,240,179,.2),transparent 70%);animation:drift3 10s ease-in-out infinite;}
    .orb4{width:160px;height:160px;bottom:200px;left:30%;background:radial-gradient(circle,rgba(0,194,255,.18),transparent 70%);animation:drift1 18s ease-in-out infinite reverse;}
    @keyframes drift1{0%,100%{transform:translate(0,0)}33%{transform:translate(-20px,30px)}66%{transform:translate(15px,-20px)}}
    @keyframes drift2{0%,100%{transform:translate(0,0)}33%{transform:translate(25px,-15px)}66%{transform:translate(-10px,25px)}}
    @keyframes drift3{0%,100%{transform:translate(0,0)}50%{transform:translate(-20px,20px)}}
    @keyframes nbounce{0%,100%{height:40%}50%{height:100%}}

    /* Splash */
    .splash{position:fixed;inset:0;z-index:999;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;background:#060612;transition:opacity .5s ease,transform .5s ease;}
    .splash.exit{opacity:0;transform:scale(1.04);pointer-events:none;}
    .splash-bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center top;opacity:.55;}
    .splash-overlay{position:absolute;inset:0;background:linear-gradient(to top,rgba(6,6,18,.98) 0%,rgba(6,6,18,.7) 50%,rgba(6,6,18,.35) 100%);}
    .splash > *:not(.splash-bg):not(.splash-overlay){position:relative;z-index:2;}
    .splash-icon{font-size:52px;animation:iconPop .6s cubic-bezier(.34,1.56,.64,1) .3s both;}
    .splash-logo{font-size:38px;font-weight:800;letter-spacing:-.03em;background:linear-gradient(135deg,#0ff0b3,#00C2FF);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;animation:fadeUp .5s ease .6s both;}
    .splash-tagline{font-size:11px;font-weight:700;letter-spacing:.25em;text-transform:uppercase;color:rgba(255,255,255,.5);animation:fadeUp .5s ease .8s both;}
    .splash-dots{display:flex;gap:8px;animation:fadeUp .5s ease 1.2s both;}
    .splash-dot{width:6px;height:6px;border-radius:50%;background:var(--accent);animation:dotPulse 1.2s ease infinite;}
    .splash-dot:nth-child(2){animation-delay:.2s;background:#7B2FFF;}
    .splash-dot:nth-child(3){animation-delay:.4s;background:#FF2D78;}
    @keyframes iconPop{from{opacity:0;transform:scale(.5)}to{opacity:1;transform:scale(1)}}
    @keyframes fadeUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
    @keyframes dotPulse{0%,100%{transform:scale(1);opacity:.5}50%{transform:scale(1.4);opacity:1}}

    /* Layout */
    .content{display:flex;flex-direction:column;flex:1;overflow:hidden;position:relative;z-index:1;}
    .header{display:flex;align-items:center;justify-content:space-between;padding:14px 18px 12px;background:rgba(6,6,18,.6);border-bottom:1px solid var(--glass-b);backdrop-filter:blur(20px);flex-shrink:0;}
    .light-mode .header{background:rgba(240,240,255,.85);}
    .logo{font-weight:800;font-size:20px;letter-spacing:-.02em;background:linear-gradient(135deg,#0ff0b3,#00C2FF);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;}
    .main-scroll{overflow-y:auto;flex:1;padding-bottom:130px;}
    .screen{padding:18px;display:flex;flex-direction:column;gap:14px;}

    /* Theme toggle */
    .theme-toggle{width:40px;height:22px;border-radius:11px;background:var(--glass);border:1px solid var(--glass-b);cursor:pointer;position:relative;transition:background .2s;}
    .theme-toggle-knob{position:absolute;top:2px;left:2px;width:18px;height:18px;border-radius:50%;background:#7B2FFF;display:flex;align-items:center;justify-content:center;font-size:10px;transition:transform .2s;}
    .theme-toggle-knob.light{transform:translateX(18px);background:#FFB800;}

    /* Live badge */
    .live-badge{display:flex;align-items:center;gap:6px;background:var(--glass);border:1px solid var(--glass-b);border-radius:20px;padding:5px 12px;font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;}
    .live-dot{width:6px;height:6px;border-radius:50%;background:#FF2D78;animation:livePulse 1.5s ease infinite;}
    @keyframes livePulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.5;transform:scale(.8)}}

    /* Bottom Nav */
    .bottom-nav{position:fixed;bottom:0;left:0;right:0;z-index:200;display:flex;background:rgba(6,6,18,.92);backdrop-filter:blur(24px);border-top:1px solid var(--glass-b);max-width:430px;margin:0 auto;}
    .light-mode .bottom-nav{background:rgba(240,240,255,.95);}
    .bn-item{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:10px 4px 12px;border:none;background:none;cursor:pointer;font-family:'Syne',sans-serif;color:var(--muted);transition:color .2s;position:relative;}
    .bn-item.active{color:var(--accent);}
    .bn-pip{position:absolute;top:5px;width:4px;height:4px;border-radius:50%;background:var(--accent);opacity:0;transition:opacity .2s;}
    .bn-item.active .bn-pip{opacity:1;}
    .bn-icon{font-size:20px;line-height:1;margin-bottom:3px;}
    .bn-label{font-size:9px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;}
    .bn-badge{position:absolute;top:4px;right:calc(50% - 20px);background:#FF2D78;color:white;font-size:8px;font-weight:800;min-width:14px;height:14px;border-radius:7px;display:flex;align-items:center;justify-content:center;padding:0 3px;}

    /* Now Playing Bar */
    .np-bar-wrap{position:fixed;bottom:62px;left:0;right:0;z-index:199;max-width:430px;margin:0 auto;padding:0 12px;pointer-events:none;}
    .np-bar{display:flex;align-items:center;gap:12px;background:linear-gradient(135deg,rgba(15,240,179,.18),rgba(0,194,255,.12));border:1px solid rgba(15,240,179,.4);border-radius:16px;padding:10px 16px;backdrop-filter:blur(20px);box-shadow:0 4px 24px rgba(15,240,179,.15);pointer-events:all;animation:fadeUp .3s ease;}
    .np-eq{display:flex;gap:2px;align-items:flex-end;height:16px;flex-shrink:0;}
    .np-eq-bar{width:3px;border-radius:2px;background:var(--accent);animation:nbounce .8s ease infinite;}
    .np-eq-bar:nth-child(1){height:60%;animation-delay:0s}.np-eq-bar:nth-child(2){height:100%;animation-delay:.15s}.np-eq-bar:nth-child(3){height:40%;animation-delay:.3s}.np-eq-bar:nth-child(4){height:80%;animation-delay:.1s}
    .np-title{font-size:13px;font-weight:700;color:var(--text);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
    .np-artist{font-size:11px;color:var(--accent);}

    /* Cards / Glass */
    .glass-card{background:var(--glass);border:1px solid var(--glass-b);border-radius:20px;padding:20px;backdrop-filter:blur(24px);}
    .light-mode .glass-card{background:rgba(255,255,255,.75);}

    /* Hero */
    .hero{background:linear-gradient(135deg,rgba(123,47,255,.25),rgba(255,45,120,.15),rgba(15,240,179,.1));border:1px solid rgba(123,47,255,.3);border-radius:24px;padding:28px 22px;position:relative;overflow:hidden;}
    .hero-eyebrow{font-size:10px;font-weight:700;letter-spacing:.2em;text-transform:uppercase;color:var(--accent);margin-bottom:10px;}
    .hero-title{font-size:46px;font-weight:800;line-height:.95;letter-spacing:-.03em;background:linear-gradient(135deg,#fff,rgba(255,255,255,.7));-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;}
    .light-mode .hero-title{background:linear-gradient(135deg,#1a1040,rgba(26,16,64,.7));-webkit-background-clip:text;background-clip:text;}
    .hero-sub{font-size:13px;color:var(--muted);margin-top:10px;line-height:1.5;}

    /* Buttons */
    .btn{display:block;width:100%;padding:16px;border-radius:14px;border:none;cursor:pointer;font-family:'Syne',sans-serif;font-size:15px;font-weight:700;transition:all .2s;text-align:center;}
    .btn-aurora{background:linear-gradient(135deg,#7B2FFF,#FF2D78,#0ff0b3);background-size:200%;color:white;animation:auroraShift 4s ease infinite;box-shadow:0 4px 24px rgba(123,47,255,.4);}
    .btn-aurora:disabled{opacity:.5;animation:none;}
    @keyframes auroraShift{0%,100%{background-position:0%}50%{background-position:100%}}
    .btn-glass{background:var(--glass);border:1px solid var(--glass-b);color:var(--text);backdrop-filter:blur(16px);}
    .btn-accent{background:rgba(15,240,179,.15);border:1px solid rgba(15,240,179,.4);color:var(--accent);}
    .btn-sm{display:inline-block;width:auto;padding:8px 16px;font-size:12px;}

    /* Input */
    .input-group{display:flex;flex-direction:column;gap:6px;}
    .input-label{font-size:11px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--muted);}
    .input{background:rgba(255,255,255,.05);border:1px solid var(--glass-b);border-radius:12px;padding:14px 16px;color:var(--text);font-family:'Syne',sans-serif;font-size:15px;outline:none;transition:border-color .2s;width:100%;}
    .input:focus{border-color:rgba(123,47,255,.5);}
    .light-mode .input{background:rgba(255,255,255,.9);color:var(--text);}
    .error-msg{color:#FF2D78;font-size:13px;font-weight:600;}

    /* Back btn */
    .back-btn{background:none;border:none;color:var(--muted);font-family:'Syne',sans-serif;font-size:13px;font-weight:700;cursor:pointer;padding:0;letter-spacing:.05em;}

    /* Section titles */
    .section-title{font-size:11px;font-weight:700;letter-spacing:.2em;text-transform:uppercase;color:var(--muted);}
    .section-title2{font-size:13px;font-weight:700;color:var(--muted);letter-spacing:.05em;}

    /* Event banner */
    .ev-banner{background:var(--glass);border:1px solid var(--glass-b);border-radius:18px;padding:18px 20px;}
    .light-mode .ev-banner{background:rgba(255,255,255,.85);border-color:rgba(100,80,200,.25);}
    .ev-name{font-size:20px;font-weight:800;letter-spacing:-.02em;}
    .light-mode .ev-name{color:#1a1040;}
    .ev-meta{font-size:12px;color:var(--muted);margin-top:4px;}
    .light-mode .ev-meta{color:#3a2060;font-weight:600;}
    .ev-code{font-family:'Syne Mono',monospace;font-size:13px;color:var(--accent);font-weight:700;letter-spacing:.15em;}
    .light-mode .ev-code{color:#6b21ff;}

    /* Stats */
    .stats-row{display:flex;gap:10px;}
    .stat-box2{flex:1;background:var(--glass);border:1px solid var(--glass-b);border-radius:14px;padding:14px 10px;text-align:center;backdrop-filter:blur(16px);}
    .light-mode .stat-box2{background:rgba(255,255,255,.8);}
    .stat-num2{font-size:24px;font-weight:800;line-height:1;}
    .stat-label2{font-size:9px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--muted);margin-top:4px;}
    .a1{background:linear-gradient(135deg,#0ff0b3,#00C2FF);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;}
    .a2{background:linear-gradient(135deg,#7B2FFF,#FF2D78);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;}
    .a3{background:linear-gradient(135deg,#FF2D78,#FFB800);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;}

    /* Track cards */
    .track-list2{display:flex;flex-direction:column;gap:8px;}
    .track-card2{display:flex;align-items:center;gap:12px;background:var(--glass);border:1px solid var(--glass-b);border-radius:16px;padding:14px 16px;backdrop-filter:blur(16px);border-left:3px solid transparent;transition:all .2s;}
    .track-card2.tc-top{border-left-color:var(--accent);background:rgba(15,240,179,.06);}
    .track-card2.tc-voted{border-left-color:#7B2FFF;background:rgba(123,47,255,.06);}
    .light-mode .track-card2{background:rgba(255,255,255,.75);}
    .track-rank2{font-size:18px;font-weight:800;min-width:24px;text-align:center;}
    .tr-top{background:linear-gradient(135deg,#0ff0b3,#00C2FF);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;}
    .track-info2{flex:1;min-width:0;}
    .track-title2{font-size:14px;font-weight:700;color:var(--text);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
    .track-artist2{font-size:12px;color:var(--muted);margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
    .track-by2{font-size:10px;color:var(--muted);margin-top:2px;opacity:.6;}
    .vote-btn2{display:flex;flex-direction:column;align-items:center;gap:2px;background:var(--glass);border:1px solid var(--glass-b);border-radius:12px;padding:8px 14px;cursor:pointer;font-family:'Syne',sans-serif;transition:all .2s;flex-shrink:0;}
    .vote-btn2:disabled{opacity:.5;cursor:default;}
    .vb-voted{background:rgba(123,47,255,.15);border-color:rgba(123,47,255,.4);}
    .vote-count2{font-size:16px;font-weight:800;color:var(--text);line-height:1;}
    .vote-label2{font-size:9px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--muted);}

    /* Search */
    .search-tabs{display:flex;background:var(--glass);border:1px solid var(--glass-b);border-radius:12px;padding:3px;gap:3px;margin-bottom:2px;}
    .search-tab{flex:1;padding:8px;border:none;border-radius:9px;font-size:12px;font-weight:700;letter-spacing:.04em;cursor:pointer;transition:all .2s;background:transparent;color:var(--muted);}
    .search-tab.active{background:linear-gradient(135deg,rgba(15,240,179,.25),rgba(0,194,255,.15));color:var(--accent);border:1px solid rgba(15,240,179,.3);}
    .sr-art{width:42px;height:42px;border-radius:8px;object-fit:cover;flex-shrink:0;}
    .sr-art-placeholder{width:42px;height:42px;border-radius:8px;background:var(--glass);display:flex;align-items:center;justify-content:center;font-size:18px;flex-shrink:0;}
    .spotify-badge{font-size:9px;font-weight:800;letter-spacing:.1em;color:#FC3C44;background:rgba(252,60,68,.12);border:1px solid rgba(252,60,68,.3);border-radius:20px;padding:2px 7px;display:inline-block;}
    .search-loading{display:flex;align-items:center;justify-content:center;gap:8px;padding:20px;color:var(--muted);font-size:13px;}
    .sr-result{display:flex;align-items:center;gap:12px;padding:12px 16px;border-radius:14px;cursor:pointer;transition:background .15s;border-bottom:1px solid rgba(255,255,255,.04);}
    .sr-result:hover{background:rgba(255,255,255,.06);}
    .sr-result.selected{background:rgba(15,240,179,.08);border-radius:14px;}
    .sr-thumb{width:44px;height:44px;border-radius:10px;background:linear-gradient(135deg,#7B2FFF,#FF2D78);display:flex;align-items:center;justify-content:center;font-size:18px;flex-shrink:0;}
    .sr-info{flex:1;min-width:0;}
    .sr-title{font-size:14px;font-weight:700;color:var(--text);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
    .sr-artist{font-size:12px;color:var(--muted);margin-top:2px;}
    .sr-icon{font-size:18px;flex-shrink:0;}

    /* Queued tracks */
    .queued-track{display:flex;align-items:center;gap:10px;background:rgba(15,240,179,.08);border:1px solid rgba(15,240,179,.25);border-radius:12px;padding:10px 14px;}
    .selected-track{background:rgba(15,240,179,.1);border:1px solid rgba(15,240,179,.4);border-radius:14px;padding:14px 16px;display:flex;align-items:center;gap:12px;}
    .selected-icon{font-size:20px;flex-shrink:0;}

    /* Chat */
    .chat-wrap{display:flex;flex-direction:column;flex:1;overflow:hidden;padding-bottom:62px;}
    .chat-messages{flex:1;overflow-y:auto;padding:14px 16px;display:flex;flex-direction:column;gap:12px;}
    .msg-bubble{display:flex;gap:10px;align-items:flex-start;}
    .msg-avatar{width:32px;height:32px;border-radius:10px;background:linear-gradient(135deg,#7B2FFF,#FF2D78);display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700;color:white;flex-shrink:0;}
    .msg-body{flex:1;min-width:0;}
    .msg-header{display:flex;gap:8px;align-items:baseline;margin-bottom:4px;}
    .msg-user{font-size:12px;font-weight:700;color:var(--accent);}
    .msg-time{font-size:10px;color:var(--muted);}
    .msg-text{font-size:14px;color:var(--text);line-height:1.4;}
    .msg-reactions{display:flex;gap:4px;flex-wrap:wrap;margin-top:6px;}
    .reaction-pill{background:rgba(255,255,255,.06);border:1px solid var(--glass-b);border-radius:20px;padding:3px 8px;font-size:12px;cursor:pointer;display:flex;align-items:center;gap:3px;transition:all .15s;}
    .reaction-pill.reacted{background:rgba(123,47,255,.2);border-color:rgba(123,47,255,.4);}
    .reaction-count{font-size:11px;font-weight:700;color:var(--muted);}
    .emoji-picker{display:flex;flex-wrap:wrap;gap:6px;padding:8px;}
    .emoji-btn{background:none;border:none;font-size:22px;cursor:pointer;padding:4px;border-radius:8px;transition:transform .1s;}
    .emoji-btn:hover{transform:scale(1.3);}
    .emoji-toggle{background:none;border:none;font-size:20px;cursor:pointer;padding:0 4px;}
    .chat-input-row{display:flex;align-items:center;gap:8px;padding:10px 14px;background:rgba(6,6,18,.8);border-top:1px solid var(--glass-b);backdrop-filter:blur(16px);}
    .chat-input{flex:1;background:rgba(255,255,255,.06);border:1px solid var(--glass-b);border-radius:22px;padding:10px 16px;color:var(--text);font-family:'Syne',sans-serif;font-size:14px;outline:none;}
    .send-btn{background:linear-gradient(135deg,#7B2FFF,#FF2D78);border:none;border-radius:50%;width:38px;height:38px;display:flex;align-items:center;justify-content:center;cursor:pointer;color:white;font-size:16px;flex-shrink:0;}

    /* Tip jar */
    .tip-jar-wrap{display:flex;flex-direction:column;align-items:center;gap:6px;}
    .tip-jar{width:110px;height:130px;position:relative;margin:0 auto;}
    .tip-jar-glass{width:100%;height:100%;border-radius:8px 8px 16px 16px;background:linear-gradient(180deg,rgba(15,240,179,.08) 0%,rgba(15,240,179,.18) 100%);border:2px solid rgba(15,240,179,.35);position:relative;overflow:hidden;box-shadow:0 0 30px rgba(15,240,179,.15),inset 0 0 20px rgba(15,240,179,.05);}
    .tip-jar-fill{position:absolute;bottom:0;left:0;right:0;background:linear-gradient(180deg,rgba(15,240,179,.4),rgba(0,194,255,.5));transition:height 1s cubic-bezier(.34,1.2,.64,1);border-radius:0 0 14px 14px;}
    .tip-jar-shine{position:absolute;top:8px;left:8px;width:12px;bottom:12px;background:linear-gradient(180deg,rgba(255,255,255,.25),transparent);border-radius:6px;}
    .tip-jar-lid{position:absolute;top:-10px;left:50%;transform:translateX(-50%);width:60px;height:12px;border-radius:6px;background:linear-gradient(135deg,rgba(15,240,179,.6),rgba(0,194,255,.6));border:1px solid rgba(15,240,179,.5);}
    .tip-jar-slot{position:absolute;top:-4px;left:50%;transform:translateX(-50%);width:24px;height:5px;border-radius:3px;background:rgba(6,6,18,.8);}
    .tip-amount-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;width:100%;}
    .tip-btn{padding:18px 12px;border-radius:16px;border:2px solid var(--glass-b);background:var(--glass);cursor:pointer;transition:all .2s;font-family:'Syne',sans-serif;font-weight:800;font-size:22px;color:var(--text);display:flex;flex-direction:column;align-items:center;gap:4px;backdrop-filter:blur(16px);}
    .tip-btn:hover{border-color:rgba(15,240,179,.4);transform:translateY(-2px);}
    .tip-btn.selected{border-color:rgba(15,240,179,.7);background:rgba(15,240,179,.12);box-shadow:0 0 20px rgba(15,240,179,.2);}
    .tip-btn-label{font-size:10px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--muted);}
    .tip-coin{font-size:28px;animation:coinSpin .6s ease;display:inline-block;}
    @keyframes coinSpin{0%{transform:rotateY(0deg) scale(1)}50%{transform:rotateY(90deg) scale(1.3)}100%{transform:rotateY(0deg) scale(1)}}
    .tip-success{display:flex;flex-direction:column;align-items:center;gap:16px;padding:20px 0;animation:fadeUp .5s ease;}
    .tip-success-icon{font-size:64px;animation:iconPop .6s cubic-bezier(.34,1.56,.64,1);}
    .tip-stats{display:flex;gap:20px;}
    .tip-stat{text-align:center;}
    .tip-stat-num{font-size:28px;font-weight:800;background:linear-gradient(135deg,#0ff0b3,#00C2FF);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;}
    .tip-stat-label{font-size:10px;font-weight:700;letter-spacing:.15em;text-transform:uppercase;color:var(--muted);margin-top:2px;}

    /* Profile */
    .profile-avatar{width:80px;height:80px;border-radius:24px;background:linear-gradient(135deg,#7B2FFF,#FF2D78);display:flex;align-items:center;justify-content:center;font-size:36px;margin:0 auto 12px;box-shadow:0 0 40px rgba(123,47,255,.4);}
    .profile-name{font-size:22px;font-weight:800;text-align:center;letter-spacing:-.02em;}
    .profile-handle{font-size:13px;color:var(--muted);text-align:center;margin-top:4px;}
    .profile-stats{display:flex;gap:10px;margin-top:16px;}

    /* QR Modal */
    .qr-modal{position:fixed;inset:0;z-index:300;display:flex;align-items:center;justify-content:center;background:rgba(6,6,18,.85);backdrop-filter:blur(8px);animation:fadeUp .2s ease;}
    .qr-box{background:rgba(14,8,32,.97);border:1px solid var(--glass-b);border-radius:28px;padding:32px 28px;display:flex;flex-direction:column;align-items:center;gap:16px;max-width:300px;width:90%;}
    .qr-grid{display:grid;grid-template-columns:repeat(21,1fr);gap:1px;background:white;padding:12px;border-radius:12px;width:200px;}
    .qr-cell{aspect-ratio:1;border-radius:1px;}

    /* Notifications */
    .notif-card{position:fixed;top:70px;left:50%;transform:translateX(-50%);z-index:400;background:rgba(14,8,32,.95);border:1px solid rgba(15,240,179,.5);border-radius:20px;padding:14px 18px;display:flex;align-items:center;gap:12px;min-width:280px;max-width:360px;backdrop-filter:blur(20px);box-shadow:0 8px 32px rgba(15,240,179,.2);animation:notifIn .45s cubic-bezier(.34,1.56,.64,1);}
    .notif-card.exit{animation:notifOut .3s ease forwards;}
    @keyframes notifIn{from{opacity:0;transform:translateX(-50%) translateY(-20px) scale(.92)}to{opacity:1;transform:translateX(-50%) translateY(0) scale(1)}}
    @keyframes notifOut{to{opacity:0;transform:translateX(-50%) translateY(-16px) scale(.95)}}
    .notif-icon{font-size:32px;flex-shrink:0;animation:iconPop .6s cubic-bezier(.34,1.56,.64,1);}
    .notif-body{flex:1;min-width:0;}
    .notif-title{font-size:10px;font-weight:700;letter-spacing:.15em;text-transform:uppercase;color:var(--accent);}
    .notif-text{font-size:15px;font-weight:800;color:var(--text);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
    .notif-sub{font-size:12px;color:var(--muted);margin-top:2px;}
    .notif-close{background:none;border:none;color:var(--muted);font-size:16px;cursor:pointer;flex-shrink:0;padding:4px;}

    /* Toast */
    .toast{position:fixed;bottom:80px;left:50%;transform:translateX(-50%);background:rgba(15,240,179,.15);border:1px solid rgba(15,240,179,.4);border-radius:20px;padding:10px 20px;font-size:13px;font-weight:700;color:var(--accent);backdrop-filter:blur(16px);animation:fadeUp .3s ease;white-space:nowrap;z-index:500;}

    /* DJ Dashboard */
    .dj-track-card{display:flex;align-items:center;gap:12px;background:var(--glass);border:1px solid var(--glass-b);border-radius:14px;padding:14px 16px;transition:all .2s;}
    .dj-track-card.approved{border-color:rgba(15,240,179,.3);background:rgba(15,240,179,.05);}
    .toggle{width:44px;height:24px;border-radius:12px;background:rgba(255,255,255,.1);border:1px solid var(--glass-b);cursor:pointer;position:relative;transition:background .2s;flex-shrink:0;}
    .toggle.on{background:rgba(15,240,179,.3);border-color:rgba(15,240,179,.5);}
    .toggle::after{content:'';position:absolute;top:2px;left:2px;width:18px;height:18px;border-radius:50%;background:rgba(255,255,255,.5);transition:transform .2s;}
    .toggle.on::after{transform:translateX(20px);background:var(--accent);}
    .stat-box{background:var(--glass);border:1px solid var(--glass-b);border-radius:14px;padding:16px;text-align:center;flex:1;}
    .stat-num{font-size:28px;font-weight:800;line-height:1;}
    .stat-label{font-size:9px;font-weight:700;letter-spacing:.15em;text-transform:uppercase;color:var(--muted);margin-top:4px;}
    .now-playing{background:linear-gradient(135deg,rgba(15,240,179,.15),rgba(0,194,255,.1));border:1px solid rgba(15,240,179,.3);border-radius:14px;padding:12px 16px;display:flex;align-items:center;gap:10px;}
  `;

  return (
    <>
      <style>{css}</style>

      {/* Splash */}
      {showSplash && (
        <div className={`splash${splashExit?" exit":""}`}>
          <img className="splash-bg" src={DJ_PHOTO} alt="" />
          <div className="splash-overlay"/>
          <div className="splash-icon">🎧</div>
          <div className="splash-logo">QueUp</div>
          <div className="splash-tagline">YOUR NIGHT · YOUR MUSIC</div>
          <div className="splash-dots">
            <div className="splash-dot"/><div className="splash-dot"/><div className="splash-dot"/>
          </div>
        </div>
      )}

      <div className={`app${lightMode?" light-mode":""}`}>
        <div className="orb orb1"/><div className="orb orb2"/>
        <div className="orb orb3"/><div className="orb orb4"/>
        <div className="content">

          {/* Header */}
          <div className="header">
            <div className="logo">QueUp</div>
            <div style={{display:"flex",gap:10,alignItems:"center"}}>
              <button className="theme-toggle" onClick={()=>setLightMode(m=>!m)}>
                <div className={`theme-toggle-knob${lightMode?" light":""}`}>{lightMode?"☀️":"🌙"}</div>
              </button>
              <div className="live-badge"><div className="live-dot"/>live</div>
            </div>
          </div>

          {/* HOME landing */}
          {view==="home" && (
            <div className="main-scroll"><div className="screen">
              <div className="hero">
                <div className="hero-eyebrow">✦ QueUp — dj request platform</div>
                <div className="hero-title">the crowd<br/><span style={{background:"linear-gradient(90deg,#0ff0b3,#00C2FF)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>picks the vibe.</span></div>
                <div className="hero-sub">queue up your tracks, vote for the vibe, and make the dj play what you actually want.</div>
              </div>
              <button className="btn btn-aurora" onClick={()=>{setError("");setView("guest-join")}}>🎵 join as guest</button>
              <button className="btn btn-glass" onClick={()=>{setError("");setView("dj-login")}}>🎛 sign in as dj</button>
            </div></div>
          )}

          {/* GUEST JOIN */}
          {view==="guest-join" && (
            <div className="main-scroll"><div className="screen">
              <button className="back-btn" onClick={()=>{setError("");setView("home")}}>← back</button>
              <div className="glass-card">
                <div className="section-title" style={{marginBottom:14}}>Enter Event Code</div>
                <div className="input-group">
                  <input className="input" placeholder="e.g. GROOVE24" value={eventCode}
                    onChange={e=>setEventCode(e.target.value.toUpperCase())}
                    onKeyDown={e=>e.key==="Enter"&&joinEvent()}/>
                </div>
                {error && <div className="error-msg">{error}</div>}
                <div style={{height:12}}/>
                <button className="btn btn-aurora" onClick={joinEvent} disabled={loading}>
                  {loading?"connecting…":"enter the room →"}
                </button>
              </div>
              <div className="glass-card" style={{textAlign:"center"}}>
                <div className="section-title" style={{marginBottom:8}}>Demo Events</div>
                <div style={{fontSize:13,color:"var(--muted)",lineHeight:1.8}}>
                  <strong style={{color:"var(--accent)"}}>GROOVE24</strong> — Saturday Night Groove<br/>
                  <strong style={{color:"var(--accent)"}}>BASS99</strong> — Bass & Beats Night
                </div>
              </div>
            </div></div>
          )}

          {/* GUEST HOME */}
          {view==="guest-home" && currentEvent && tab==="home" && (
            <div className="main-scroll"><div className="screen">
              <div className="ev-banner">
                <div style={{fontSize:10,fontWeight:700,letterSpacing:".2em",textTransform:"uppercase",color:"var(--accent)",marginBottom:10}}>✦ Event Info</div>
                <div style={{display:"flex",flexDirection:"column",gap:6}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"baseline"}}>
                    <div style={{fontSize:10,fontWeight:700,letterSpacing:".12em",textTransform:"uppercase",color:"var(--muted)"}}>Event</div>
                    <div className="ev-name">{currentEvent.name}</div>
                  </div>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"baseline"}}>
                    <div style={{fontSize:10,fontWeight:700,letterSpacing:".12em",textTransform:"uppercase",color:"var(--muted)"}}>DJ</div>
                    <div style={{fontSize:14,fontWeight:700}}>{currentEvent.dj}</div>
                  </div>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"baseline"}}>
                    <div style={{fontSize:10,fontWeight:700,letterSpacing:".12em",textTransform:"uppercase",color:"var(--muted)"}}>Venue</div>
                    <div style={{fontSize:14,fontWeight:700}}>{currentEvent.venue}</div>
                  </div>
                </div>
                <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginTop:12,paddingTop:10,borderTop:"1px solid var(--glass-b)"}}>
                  <div className="ev-code">✦ {currentEvent.code}</div>
                  <button className="btn btn-glass btn-sm" style={{fontSize:11,padding:"5px 12px"}} onClick={()=>setShowQR(true)}>📱 QR</button>
                </div>
              </div>
              <div className="stats-row">
                <div className="stat-box2"><div className="stat-num2 a1">{tracks.length}</div><div className="stat-label2">Requests</div></div>
                <div className="stat-box2"><div className="stat-num2 a2">{tracks.reduce((s,t)=>s+t.votes,0)}</div><div className="stat-label2">Votes</div></div>
                <div className="stat-box2"><div className="stat-num2 a3">{reqCount}</div><div className="stat-label2">Your Reqs</div></div>
              </div>
              {playingTrack && (
                <div style={{background:"linear-gradient(135deg,rgba(15,240,179,.12),rgba(0,194,255,.08))",border:"1px solid rgba(15,240,179,.3)",borderRadius:16,padding:"14px 16px",display:"flex",alignItems:"center",gap:12}}>
                  <div style={{display:"flex",gap:2,alignItems:"flex-end",height:20,flexShrink:0}}>
                    {[60,100,40,80].map((h,i)=><div key={i} style={{width:3,height:`${h}%`,borderRadius:2,background:"var(--accent)",animation:`nbounce .8s ease ${i*.15}s infinite`}}/>)}
                  </div>
                  <div style={{flex:1,minWidth:0}}>
                    <div style={{fontSize:10,fontWeight:700,color:"var(--accent)",letterSpacing:".15em",textTransform:"uppercase"}}>Now Playing</div>
                    <div style={{fontSize:15,fontWeight:800,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{playingTrack.title}</div>
                    <div style={{fontSize:12,color:"var(--muted)"}}>{playingTrack.artist}</div>
                  </div>
                </div>
              )}
              <button className="btn btn-aurora" onClick={()=>setTab("tracks")} style={{display:"flex",alignItems:"center",gap:10,justifyContent:"center"}}>
                <span>🎵</span><span>Browse & Request Tracks</span>
              </button>
              <button className="btn btn-glass" onClick={()=>setTab("tip")} style={{display:"flex",alignItems:"center",gap:10,justifyContent:"center"}}>
                <span>💰</span><span>Tip the DJ</span>
              </button>
            </div></div>
          )}

          {/* GUEST TRACKS */}
          {view==="guest-home" && currentEvent && tab==="tracks" && (
            <div className="main-scroll"><div className="screen">
              {reqCount>=3 ? (
                <div style={{background:"rgba(255,45,120,.1)",border:"1px solid rgba(255,45,120,.3)",borderRadius:14,padding:"16px 18px",textAlign:"center"}}>
                  <div style={{fontSize:16,fontWeight:800,color:"#ff6b9d"}}>🎵 3 requests max</div>
                  <div style={{fontSize:12,color:"var(--muted)",marginTop:4}}>Hit the limit — vote for existing tracks!</div>
                </div>
              ) : (
                <button className="btn btn-aurora" onClick={()=>{setError("");setSearchQuery("");setSelectedTrack(null);setQueuedTracks([]);setView("guest-suggest");}} style={{fontSize:"16px",fontWeight:"800",padding:"18px 24px",borderRadius:"14px",display:"flex",alignItems:"center",gap:10}}>
                  <span style={{fontSize:"20px"}}>🎵</span>
                  <span>Suggest a Track</span>
                  <span style={{marginLeft:"auto",background:"rgba(0,0,0,0.15)",borderRadius:"20px",padding:"3px 10px",fontSize:"11px",fontWeight:"700"}}>+ ADD</span>
                </button>
              )}
              <div className="section-title2">🔥 Track Requests — Vote for your faves</div>
              <div className="track-list2">
                {sorted.map((track,i)=>(
                  <div key={track.id} className={`track-card2 ${i===0?"tc-top":""} ${votedTracks.has(track.id)?"tc-voted":""}`}>
                    <div className={`track-rank2 ${i===0?"tr-top":""}`}>{i+1}</div>
                    <div className="track-info2">
                      <div className="track-title2">{track.title}</div>
                      <div className="track-artist2">{track.artist}</div>
                      <div className="track-by2">@{track.suggestedBy}</div>
                    </div>
                    <button className={`vote-btn2 ${votedTracks.has(track.id)?"vb-voted":""}`} onClick={()=>vote(track.id)} disabled={votedTracks.has(track.id)}>
                      <span className="vote-count2">{track.votes}</span>
                      <span className="vote-label2">{votedTracks.has(track.id)?"voted":"vote"}</span>
                    </button>
                  </div>
                ))}
              </div>
            </div></div>
          )}

          {/* GUEST TIP */}
          {view==="guest-home" && currentEvent && tab==="tip" && (
            <div className="main-scroll"><div className="screen">
              <div className="glass-card" style={{textAlign:"center"}}>
                <div className="section-title" style={{marginBottom:16}}>Tip the DJ</div>
                {tipSent ? (
                  <div className="tip-success">
                    <div className="tip-success-icon">🎉</div>
                    <div style={{fontSize:18,fontWeight:800,color:"var(--accent)"}}>Thanks! You&apos;re a legend 🙌</div>
                    <div className="tip-stats">
                      <div className="tip-stat"><div className="tip-stat-num">£{tipAmt}</div><div className="tip-stat-label">Your tip</div></div>
                      <div className="tip-stat"><div className="tip-stat-num">£{tipTotal}</div><div className="tip-stat-label">Total tonight</div></div>
                    </div>
                    <button className="btn btn-glass btn-sm" onClick={()=>{setTipSent(false);setTipAmt(null);}}>Tip again</button>
                  </div>
                ) : (
                  <>
                    <div className="tip-jar-wrap" style={{marginBottom:20}}>
                      <div className="tip-jar">
                        <div className="tip-jar-lid"/><div className="tip-jar-slot"/>
                        <div className="tip-jar-glass">
                          <div className="tip-jar-fill" style={{height:`${tipFill}%`}}/>
                          <div className="tip-jar-shine"/>
                        </div>
                      </div>
                      <div style={{fontSize:11,color:"var(--muted)",fontWeight:700,letterSpacing:".1em",textTransform:"uppercase",marginTop:6}}>Tonight&apos;s jar</div>
                    </div>
                    <div className="tip-amount-grid" style={{marginBottom:16}}>
                      {[1,2,5,10].map(amt=>(
                        <button key={amt} className={`tip-btn${tipAmt===amt?" selected":""}`} onClick={()=>setTipAmt(amt)}>
                          <span className="tip-coin">💰</span>
                          <span>£{amt}</span>
                          <span className="tip-btn-label">{amt===1?"cheers":amt===2?"nice":amt===5?"big up":"legend"}</span>
                        </button>
                      ))}
                    </div>
                    <button className="btn btn-aurora" disabled={!tipAmt} onClick={()=>{
                      if(!tipAmt) return;
                      setTipTotal(t=>t+tipAmt);
                      setTipFill(f=>Math.min(90,f+tipAmt*6));
                      setTipSent(true);
                    }}>
                      {tipAmt ? `Send £${tipAmt} tip 🎶` : "Select an amount"}
                    </button>
                  </>
                )}
              </div>
            </div></div>
          )}

          {/* GUEST CHAT */}
          {view==="guest-home" && currentEvent && tab==="chat" && (
            <div className="chat-wrap">
              <div className="chat-messages">
                {messages.map(msg=>(
                  <div key={msg.id} className="msg-bubble">
                    <div className="msg-avatar">{msg.user[0].toUpperCase()}</div>
                    <div className="msg-body">
                      <div className="msg-header">
                        <span className="msg-user">@{msg.user}</span>
                        <span className="msg-time">{msg.time}</span>
                      </div>
                      <div className="msg-text">{msg.text}</div>
                      {Object.keys(msg.reactions).length>0 && (
                        <div className="msg-reactions">
                          {Object.entries(msg.reactions).map(([emoji,count])=>(
                            <div key={emoji} className={`reaction-pill${reactedMsgs[`${msg.id}-${emoji}`]?" reacted":""}`} onClick={()=>addReaction(msg.id,emoji)}>
                              {emoji} <span className="reaction-count">{count}</span>
                            </div>
                          ))}
                        </div>
                      )}
                      <div style={{display:"flex",gap:4,marginTop:6,flexWrap:"wrap"}}>
                        {["🔥","💃","🎵","🙌"].map(e=>(
                          <div key={e} className={`reaction-pill${reactedMsgs[`${msg.id}-${e}`]?" reacted":""}`} onClick={()=>addReaction(msg.id,e)} style={{padding:"2px 7px",fontSize:13}}>{e}</div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
                <div ref={chatEndRef}/>
              </div>
              {showEmoji && (
                <div style={{padding:"8px 16px"}}>
                  <div className="emoji-picker">{REACTION_EMOJIS.map(e=><button key={e} className="emoji-btn" onClick={()=>{setChatInput(p=>p+e);setShowEmoji(false)}}>{e}</button>)}</div>
                </div>
              )}
              <div className="chat-input-row">
                <button className="emoji-toggle" onClick={()=>setShowEmoji(p=>!p)}>😊</button>
                <input className="chat-input" placeholder="say something…" value={chatInput}
                  onChange={e=>setChatInput(e.target.value)} onKeyDown={e=>e.key==="Enter"&&sendMessage()}/>
                <button className="send-btn" onClick={sendMessage}>➤</button>
              </div>
            </div>
          )}

          {/* GUEST PROFILE */}
          {view==="guest-home" && currentEvent && tab==="profile" && (
            <div className="main-scroll"><div className="screen">
              <div className="glass-card" style={{textAlign:"center",padding:"28px 20px"}}>
                <div className="profile-avatar">🎧</div>
                <div className="profile-name">@{handle||guestName}</div>
                <div className="profile-handle">{currentEvent.name}</div>
                <div className="profile-stats">
                  <div className="stat-box2" style={{flex:1}}><div className="stat-num2 a1">{reqCount}</div><div className="stat-label2">Requests</div></div>
                  <div className="stat-box2" style={{flex:1}}><div className="stat-num2 a2">{votedTracks.size}</div><div className="stat-label2">Votes</div></div>
                  <div className="stat-box2" style={{flex:1}}><div className="stat-num2 a3">{tipTotal>0?"£"+tipTotal:"—"}</div><div className="stat-label2">Tipped</div></div>
                </div>
              </div>
              <div className="glass-card">
                <div className="section-title" style={{marginBottom:14}}>Event Info</div>
                <div style={{display:"flex",flexDirection:"column",gap:12}}>
                  {[["Event",currentEvent.name],["DJ",currentEvent.dj],["Venue",currentEvent.venue],["Code",currentEvent.code]].map(([k,v])=>(
                    <div key={k} style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                      <span style={{color:"var(--muted)",fontSize:13}}>{k}</span>
                      <span style={{fontWeight:700,fontSize:13,color:k==="Code"?"var(--accent)":undefined}}>{v}</span>
                    </div>
                  ))}
                </div>
              </div>
              <button className="btn btn-aurora" onClick={()=>setShowQR(true)}>📱 Show QR Code</button>
              <button className="btn btn-glass" onClick={()=>{setView("home");setTab("home");}}>🚪 Leave Event</button>
            </div></div>
          )}

          {/* GUEST SUGGEST */}
          {view==="guest-suggest" && (
            <div className="main-scroll"><div className="screen">
              <button className="back-btn" onClick={()=>{setError("");setView("guest-home");setTab("tracks");}}>← back</button>
              <div style={{display:"flex",alignItems:"flex-end",justifyContent:"space-between"}}>
                <div>
                  <div style={{fontWeight:800,fontSize:26,letterSpacing:"-.02em"}}>suggest tracks</div>
                  <div style={{fontSize:13,color:"var(--muted)",marginTop:4}}>iTunes + 115-song library 🎵</div>
                </div>
                <div style={{background:"var(--glass)",border:"1px solid var(--glass-b)",borderRadius:"12px",padding:"8px 14px",textAlign:"center",flexShrink:0}}>
                  <div style={{fontWeight:800,fontSize:22,background:"linear-gradient(135deg,#0ff0b3,#00C2FF)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>{queuedTracks.length}/3</div>
                  <div style={{fontSize:9,fontWeight:700,letterSpacing:".15em",textTransform:"uppercase",color:"var(--muted)"}}>queued</div>
                </div>
              </div>
              <div className="input-group">
                <div className="input-label">your handle</div>
                <input className="input" placeholder="e.g. maya.wav" value={handle} onChange={e=>{setHandle(e.target.value);setError("");}}/>
              </div>
              {queuedTracks.length>0 && (
                <div style={{display:"flex",flexDirection:"column",gap:8}}>
                  <div className="section-title">Queued tracks</div>
                  {queuedTracks.map((t,i)=>(
                    <div key={i} className="queued-track">
                      <span style={{fontSize:18}}>🎵</span>
                      <div style={{flex:1,minWidth:0}}>
                        <div style={{fontWeight:700,fontSize:13,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{t.title}</div>
                        <div style={{fontSize:11,color:"var(--muted)"}}>{t.artist}</div>
                      </div>
                      <button style={{background:"none",border:"none",color:"var(--muted)",cursor:"pointer",fontSize:16}} onClick={()=>setQueuedTracks(p=>p.filter((_,j)=>j!==i))}>✕</button>
                    </div>
                  ))}
                </div>
              )}
              <div className="input-group">
                <div className="search-tabs">
                  <button className={`search-tab${searchMode==="spotify"?" active":""}`} onClick={()=>{setSearchMode("spotify");setSearchQuery("");setSelectedTrack(null);}}>🎵 iTunes</button>
                  <button className={`search-tab${searchMode==="library"?" active":""}`} onClick={()=>{setSearchMode("library");setSearchQuery("");setSelectedTrack(null);}}>📂 Library</button>
                </div>
                <input className="input" placeholder={searchMode==="spotify"?"Search any song on iTunes…":"Search 115 songs…"} value={searchQuery}
                  onChange={e=>{setSearchQuery(e.target.value);setSelectedTrack(null);}}/>
              </div>
              {searchMode==="spotify" && spotifyLoading && (
                <div className="search-loading"><span>🔍</span> Searching Spotify…</div>
              )}
              {spotifyError && searchMode==="spotify" && (
                <div className="error-msg">{spotifyError}</div>
              )}
              {searchMode==="spotify" && !spotifyLoading && !spotifyError && searchQuery.length>1 && spotifyResults.length===0 && (
                <div className="search-loading" style={{color:"var(--muted)"}}>No results — try a different search</div>
              )}
              {searchMode==="spotify" && !spotifyLoading && spotifyResults.length>0 && (
                <div style={{background:"var(--glass)",border:"1px solid var(--glass-b)",borderRadius:16,overflow:"hidden"}}>
                  {spotifyResults.map(t=>(
                    <div key={t.id} className={`sr-result${selectedTrack?.id===t.id?" selected":""}`}
                      onClick={()=>{setSelectedTrack(t);setSearchQuery(t.title);}}>
                      {t.albumArt ? <img className="sr-art" src={t.albumArt} alt="" /> : <div className="sr-art-placeholder">🎵</div>}
                      <div className="sr-info">
                        <div className="sr-title">{t.title}</div>
                        <div className="sr-artist">{t.artist} · {t.duration}</div>
                      </div>
                      {selectedTrack?.id===t.id && <span className="sr-icon">✓</span>}
                    </div>
                  ))}
                </div>
              )}
              {searchMode==="library" && searchResults.length>0 && (
                <div style={{background:"var(--glass)",border:"1px solid var(--glass-b)",borderRadius:16,overflow:"hidden"}}>
                  {searchResults.map(t=>(
                    <div key={t.id} className={`sr-result${selectedTrack?.id===t.id?" selected":""}`}
                      onClick={()=>{setSelectedTrack(t);setSearchQuery(t.title);}}>
                      <div className="sr-art-placeholder">🎵</div>
                      <div className="sr-info">
                        <div className="sr-title">{t.title}</div>
                        <div className="sr-artist">{t.artist} · {t.duration}</div>
                      </div>
                      {selectedTrack?.id===t.id && <span className="sr-icon">✓</span>}
                    </div>
                  ))}
                </div>
              )}
              {selectedTrack && (
                <div className="selected-track">
                  {selectedTrack.albumArt ? <img className="sr-art" src={selectedTrack.albumArt} alt="" /> : <span className="selected-icon">🎵</span>}
                  <div style={{flex:1,minWidth:0}}>
                    <div style={{fontWeight:700,fontSize:15,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{selectedTrack.title}</div>
                    <div style={{fontSize:12,color:"var(--muted)"}}>{selectedTrack.artist}</div>
                  </div>
                  <button className="btn btn-glass btn-sm" disabled={queuedTracks.length>=3||queuedTracks.some(t=>t.id===selectedTrack.id)}
                    onClick={()=>{if(queuedTracks.length<3&&!queuedTracks.some(t=>t.id===selectedTrack.id)){setQueuedTracks(p=>[...p,selectedTrack]);setSelectedTrack(null);setSearchQuery("");}}}>
                    + Add
                  </button>
                </div>
              )}
              {error && <div className="error-msg">{error}</div>}
              <button className="btn btn-aurora" disabled={loading||!queuedTracks.length||!handle.trim()} onClick={submitTracks}>
                {loading?"submitting…":`Submit ${queuedTracks.length} track${queuedTracks.length!==1?"s":""} →`}
              </button>
            </div></div>
          )}

          {/* DJ LOGIN */}
          {view==="dj-login" && (
            <div className="main-scroll"><div className="screen">
              <button className="back-btn" onClick={()=>{setError("");setView("home")}}>← back</button>
              <div className="glass-card">
                <div className="section-title" style={{marginBottom:14}}>DJ Sign In</div>
                <div className="input-group">
                  <div className="input-label">DJ Name</div>
                  <input className="input" placeholder="DJ Suukz" value={djName} onChange={e=>setDjName(e.target.value)}/>
                </div>
                <div style={{height:10}}/>
                <div className="input-group">
                  <div className="input-label">Password</div>
                  <input className="input" type="password" placeholder="••••••" value={djPassword}
                    onChange={e=>setDjPassword(e.target.value)} onKeyDown={e=>e.key==="Enter"&&djLogin()}/>
                </div>
                {error && <div className="error-msg">{error}</div>}
                <div style={{height:12}}/>
                <button className="btn btn-aurora" onClick={djLogin} disabled={loading}>
                  {loading?"signing in…":"sign in →"}
                </button>
              </div>
              <div className="glass-card" style={{textAlign:"center"}}>
                <div style={{fontSize:12,color:"var(--muted)"}}>Demo password: <strong style={{color:"var(--accent)"}}>dj1234</strong></div>
              </div>
            </div></div>
          )}

          {/* DJ DASHBOARD */}
          {view==="dj-dashboard" && currentEvent && (
            <div className="main-scroll"><div className="screen">
              <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
                <div>
                  <div style={{fontWeight:800,fontSize:22,letterSpacing:"-.02em"}}>🎛 Dashboard</div>
                  <div style={{fontSize:13,color:"var(--muted)",marginTop:2}}>{currentEvent.name}</div>
                </div>
                <button className="btn btn-glass btn-sm" onClick={()=>setView("home")}>sign out</button>
              </div>
              <div style={{display:"flex",gap:10}}>
                <div className="stat-box"><div className="stat-num a1">{tracks.length}</div><div className="stat-label">requests</div></div>
                <div className="stat-box"><div className="stat-num a2">{approvedTracks.size}</div><div className="stat-label">approved</div></div>
                <div className="stat-box"><div className="stat-num a3">{tracks.reduce((s,t)=>s+t.votes,0)}</div><div className="stat-label">votes</div></div>
              </div>
              {playingTrack && (
                <div className="now-playing">
                  <span style={{fontSize:24}}>▶</span>
                  <div style={{flex:1}}>
                    <div style={{fontSize:11,fontWeight:700,color:"var(--accent)",letterSpacing:".1em",textTransform:"uppercase"}}>Now Playing</div>
                    <div style={{fontWeight:700}}>{playingTrack.title} — {playingTrack.artist}</div>
                  </div>
                </div>
              )}
              <div className="section-title">Track Queue — by votes</div>
              <div style={{display:"flex",flexDirection:"column",gap:8}}>
                {sorted.map((track,i)=>(
                  <div key={track.id} className={`dj-track-card${approvedTracks.has(track.id)?" approved":""}`}>
                    <div style={{fontWeight:800,fontSize:20,minWidth:24,...(i===0?{background:"linear-gradient(135deg,#0ff0b3,#00C2FF)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}:{color:"rgba(255,255,255,.15)"})}}>{i+1}</div>
                    <div style={{flex:1,minWidth:0}}>
                      <div style={{fontSize:14,fontWeight:700,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{track.title}</div>
                      <div style={{fontSize:12,color:"var(--muted)",marginTop:2}}>{track.artist} · {track.votes} votes</div>
                    </div>
                    <div style={{display:"flex",gap:8,alignItems:"center"}}>
                      <button className="btn btn-glass btn-sm" style={{padding:"7px 12px",fontSize:12}}
                        onClick={()=>{setPlayingTrack(track);showToast(`▶ Now playing: ${track.title}`);showGuestNotif(track);}}>▶</button>
                      <div className={`toggle${approvedTracks.has(track.id)?" on":""}`}
                        onClick={()=>setApprovedTracks(p=>{const n=new Set(p);n.has(track.id)?n.delete(track.id):n.add(track.id);return n;})}/>
                    </div>
                  </div>
                ))}
              </div>
              <div style={{display:"flex",gap:10}}>
                <button className="btn btn-accent" style={{flex:1}} onClick={()=>{setApprovedTracks(new Set(tracks.map(t=>t.id)));showToast("✓ all approved");}}>approve all</button>
                <button className="btn btn-glass" style={{flex:1}} onClick={()=>{setApprovedTracks(new Set());showToast("cleared");}}>clear</button>
              </div>
            </div></div>
          )}

        </div>

        {/* Bottom Nav — guests only */}
        {inEvent && (
          <nav className="bottom-nav">
            <button className={`bn-item${tab==="home"?" active":""}`} onClick={()=>setTab("home")}>
              <div className="bn-pip"/><span className="bn-icon">🏠</span><span className="bn-label">Home</span>
            </button>
            <button className={`bn-item${tab==="tracks"?" active":""}`} onClick={()=>setTab("tracks")}>
              <div className="bn-pip"/><span className="bn-icon">🎵</span><span className="bn-label">Tracks</span>
            </button>
            <button className={`bn-item${tab==="tip"?" active":""}`} onClick={()=>setTab("tip")}>
              <div className="bn-pip"/><span className="bn-icon">💰</span><span className="bn-label">Tip</span>
            </button>
            <button className={`bn-item${tab==="chat"?" active":""}`} onClick={()=>{setTab("chat");setUnreadChat(0);}}>
              <div className="bn-pip"/>
              {unreadChat>0 && <span className="bn-badge">{unreadChat}</span>}
              <span className="bn-icon">💬</span><span className="bn-label">Chat</span>
            </button>
            <button className={`bn-item${tab==="profile"?" active":""}`} onClick={()=>setTab("profile")}>
              <div className="bn-pip"/><span className="bn-icon">👤</span><span className="bn-label">Profile</span>
            </button>
          </nav>
        )}

        {/* Now Playing bar */}
        {inEvent && playingTrack && (
          <div className="np-bar-wrap">
            <div className="np-bar">
              <div className="np-eq">
                <div className="np-eq-bar"/><div className="np-eq-bar"/>
                <div className="np-eq-bar"/><div className="np-eq-bar"/>
              </div>
              <div style={{flex:1,minWidth:0}}>
                <div className="np-title">{playingTrack.title}</div>
                <div className="np-artist">{playingTrack.artist}</div>
              </div>
            </div>
          </div>
        )}

        {/* QR Modal */}
        {showQR && currentEvent && (
          <div className="qr-modal" onClick={()=>setShowQR(false)}>
            <div className="qr-box" onClick={e=>e.stopPropagation()}>
              <div style={{fontSize:11,fontWeight:700,color:"var(--muted)",letterSpacing:".15em",textTransform:"uppercase"}}>Scan to Join</div>
              <div style={{fontSize:20,fontWeight:800}}>{currentEvent.name}</div>
              <div className="qr-grid">
                {makeQR(currentEvent.code).map((dark,i)=>(
                  <div key={i} className="qr-cell" style={{background:dark?"#0f0820":"white"}}/>
                ))}
              </div>
              <div style={{fontFamily:"'Syne Mono',monospace",fontSize:20,fontWeight:700,color:"var(--accent)",letterSpacing:".2em"}}>{currentEvent.code}</div>
              <div style={{fontSize:12,color:"var(--muted)"}}>Share this code or scan QR</div>
              <button className="btn btn-glass btn-sm" onClick={()=>setShowQR(false)}>close</button>
            </div>
          </div>
        )}

        {/* Guest Now Playing notification */}
        {guestNotif && (
          <div className={`notif-card${notifExit?" exit":""}`}>
            <div className="notif-icon">🎵</div>
            <div className="notif-body">
              <div className="notif-title">▶ Now Playing</div>
              <div className="notif-text">{guestNotif.title}</div>
              <div className="notif-sub">{guestNotif.artist}</div>
            </div>
            <button className="notif-close" onClick={()=>{setNotifExit(true);setTimeout(()=>setGuestNotif(null),300);}}>✕</button>
          </div>
        )}

        {toast && <div className="toast">{toast}</div>}
      </div>
    </>
  );
}
