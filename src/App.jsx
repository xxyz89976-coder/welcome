import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { ArrowDown, ArrowUpRight, CalendarDays, Camera, Check, Copy, Heart, MapPin, Mic, Pause, Play, QrCode, Sparkles, Stars, Volume2, VolumeX, MessageCircle, Trophy } from 'lucide-react'
import { wedding } from './data'
import photo1 from './assets/couple-1.jpg'
import photo2 from './assets/couple-2.jpg'
import photo3 from './assets/couple-3.jpg'
import photo4 from './assets/couple-4.jpg'
import weddingSong from './assets/puttamalli.mp3'

const photos = [photo1, photo2, photo3, photo4]
const pad = n => String(n).padStart(2, '0')

function useCountdown() {
  const target = useMemo(() => new Date(wedding.dateISO).getTime(), [])
  const [now, setNow] = useState(Date.now())
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(id) }, [])
  const diff = Math.max(0, target - now)
  return { days: Math.floor(diff / 86400000), hours: Math.floor(diff / 3600000) % 24, minutes: Math.floor(diff / 60000) % 60, seconds: Math.floor(diff / 1000) % 60 }
}

function Petals() {
  return <div className="petal-field" aria-hidden="true">{Array.from({length: 18}, (_,i) => <i key={i} style={{'--i':i, '--delay':`${(i%9)*-1.7}s`, '--left':`${(i*17)%100}%`}} />)}</div>
}

function App() {
  const [opened, setOpened] = useState(false)
  const [soundOn, setSoundOn] = useState(false)
  const [joke, setJoke] = useState('Tap below to reveal the official love-story verdict.')
  const [copied, setCopied] = useState(false)
  const [videoPlaying, setVideoPlaying] = useState(false)
  const [videoStep, setVideoStep] = useState(0)
  const [wishName, setWishName] = useState('')
  const [wishMessage, setWishMessage] = useState('')
  const [quizChoice, setQuizChoice] = useState(null)
  const [voiceSpeaking, setVoiceSpeaking] = useState(false)
  const audioRef = useRef(null)
  const timerRef = useRef(null)
  const [wishes, setWishes] = useState(() => {
    try { return JSON.parse(localStorage.getItem('wedding-wishes') || '[]') } catch { return [] }
  })
  const count = useCountdown()
  const { scrollYProgress } = useScroll()
  const progress = useTransform(scrollYProgress, [0, 1], ['0%', '100%'])

  const openMap = () => window.open(wedding.mapUrl, '_blank', 'noopener,noreferrer')
  const rsvp = () => {
    const msg = `Hello! I would love to attend the wedding of ${wedding.bride} & ${wedding.groom} on ${wedding.dateLabel}.`
    const phone = wedding.rsvpPhone.replace(/\D/g, '')
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer')
  }
  const copyDate = async () => {
    try { await navigator.clipboard.writeText(`${wedding.dateLabel} · ${wedding.venueName}`); setCopied(true); setTimeout(()=>setCopied(false),1800) } catch { setCopied(false) }
  }

  useEffect(() => {
    if (!videoPlaying) return
    timerRef.current = setInterval(() => setVideoStep(step => (step + 1) % photos.length), 2200)
    return () => clearInterval(timerRef.current)
  }, [videoPlaying])

  useEffect(() => () => {
    if (timerRef.current) clearInterval(timerRef.current)
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current.src = ''
    }
  }, [])

  const startMusic = () => {
    if (audioRef.current) return
    const audio = new Audio(weddingSong)
    audio.loop = true
    audio.volume = 0.55
    audioRef.current = audio
    audio.play().then(() => {
      if (audioRef.current === audio) setSoundOn(true)
    }).catch(() => {
      if (audioRef.current === audio) {
        audioRef.current = null
        setSoundOn(false)
      }
    })
  }

  const toggleMusic = () => {
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current = null
      setSoundOn(false)
      return
    }
    startMusic()
  }

  const openInvitation = () => {
    setOpened(true)
    startMusic()
  }

  const speakInvitation = () => {
    if (!('speechSynthesis' in window)) return
    window.speechSynthesis.cancel()
    const text = `ಪ್ರಿಯರೆಲ್ಲರಿಗೂ ನಮಸ್ಕಾರ. ಶಿವಾನಂದ್ ಮತ್ತು ನಿರ್ಮಲಾಳ ಮಧುರ ಮದುವೆಗೆ ನಿಮ್ಮೆಲ್ಲರನ್ನೂ ಆಗಮನಕ್ಕಾಗಿ ಸಂತೋಷದಿಂದ ಕರೆಯುತ್ತಿದ್ದೇವೆ. ಫೆಬ್ರವರಿ ಹದಿನೈದು, ಎರಡು ಸಾವಿರ ಇಪ್ಪತ್ತೇಳು. ನಮ್ಮ ಸಂತೋಷದಲ್ಲೀ ಭಾಗವಹಿಸಿ.`
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = 'kn-IN'
    utterance.rate = 0.82
    utterance.onend = () => setVoiceSpeaking(false)
    setVoiceSpeaking(true)
    window.speechSynthesis.speak(utterance)
  }

  const addWish = event => {
    event.preventDefault()
    if (!wishName.trim() || !wishMessage.trim()) return
    const next = [{ name: wishName.trim(), message: wishMessage.trim(), id: Date.now() }, ...wishes]
    setWishes(next)
    localStorage.setItem('wedding-wishes', JSON.stringify(next))
    setWishName('')
    setWishMessage('')
  }

  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=230x230&margin=12&data=${encodeURIComponent(window.location.href)}`

  return <div className="site-shell">
    {!opened && <div className="door-opening" aria-label="Wedding invitation entrance">
      <div className="door-frame">
        <div className="door-hinge door-left"><span>ಶುಭ<br/>ಮಂಗಳ</span></div>
        <div className="door-hinge door-right"><span>S <b>♥</b> N</span></div>
        <div className="door-center">
          <span className="door-star">✦</span>
          <p className="eyebrow">YOU'RE OFFICIALLY INVITED</p>
          <h2>Two hearts.<br/><em>One comedy show.</em></h2>
          <button className="pill-button light" onClick={openInvitation}>Open the wedding <Heart size={16} fill="currentColor"/></button>
        </div>
      </div>
    </div>}
    <motion.div className="scroll-progress" style={{scaleX:progress}} />
    <Petals />
    <header className="topbar">
      <a className="brand" href="#home">S <span>✦</span> N</a>
      <nav><a href="#story">Our story</a><a href="#moments">Moments</a><a href="#details">The big day</a></nav>
      <a className="nav-rsvp" href="#rsvp">You're invited <ArrowUpRight size={14}/></a>
    </header>

    <main>
      <section className="hero" id="home">
        <div className="hero-glow" />
        <div className="hero-copy">
          <motion.p className="eyebrow" initial={{opacity:0,y:15}} animate={{opacity:1,y:0}} transition={{delay:.2}}>THE UNOFFICIALly OFFICIAL INVITATION</motion.p>
          <motion.h1 initial={{opacity:0,y:30}} animate={{opacity:1,y:0}} transition={{duration:.8,delay:.3}}>A little bit of<br/><em>madness.</em><br/>A lifetime of love.</motion.h1>
          <motion.p className="hero-sub" initial={{opacity:0}} animate={{opacity:1}} transition={{delay:.8}}>Two people. One forever. And a whole lot of dancing.</motion.p>
          <motion.div className="hero-names" initial={{opacity:0}} animate={{opacity:1}} transition={{delay:1}}>
            <span>{wedding.bride}</span><b>&</b><span>{wedding.groom}</span>
          </motion.div>
          <motion.a href="#details" className="round-link" initial={{scale:0}} animate={{scale:1}} transition={{delay:1.1,type:'spring'}}>Explore<br/>the madness <ArrowDown size={17}/></motion.a>
        </div>
        <motion.div className="hero-photo-wrap" initial={{opacity:0,rotate:5,y:50}} animate={{opacity:1,rotate:0,y:0}} transition={{duration:1,delay:.4}}>
          <div className="photo-backdrop" />
          <div className="hero-photo-card"><img src={photo3} alt="The couple sharing a happy moment" /></div>
          <div className="photo-sticker sticker-one">LOVE<br/>LOADING...</div>
          <div className="photo-sticker sticker-two">100%<br/>DRAMA</div>
          <span className="hero-sparkle sparkle-a">✳</span><span className="hero-sparkle sparkle-b">✦</span>
        </motion.div>
        <div className="hero-bottom"><span>SCROLL TO FALL IN LOVE</span><span>15 · 02 · 2027</span></div>
      </section>

      <section className="love-chapter" aria-label="Our story and wedding party">
      <div className="intro section-pad">
        <p className="eyebrow">ನಮ್ಮ ಪ್ರೀತಿಯ ಕಥೆ · OUR LOVE STORY</p>
        <h2>Some love stories are written<br/>in the <em>stars.</em> Ours was probably<br/>written in the group chat.</h2>
        <p className="intro-note">We found our favourite person. Now we're making it everyone's problem. Come celebrate with us!</p>
        <div className="kan-line">“ಒಟ್ಟಾಗಿ ನಗೋಣ, ಒಟ್ಟಾಗಿ ಬಾಳೋಣ.”</div>
      </div>

      <div className="story section-pad" id="story">
        <div className="section-heading"><p className="eyebrow">CHAPTER 01 — THE PLOT TWIST</p><h2>How it all <em>began</em></h2></div>
        <div className="story-grid">
          <div className="story-image tilt-card"><img src={photo1} alt="The couple standing together" /><span className="image-caption">Exhibit A: suspiciously cute.</span></div>
          <div className="story-text">
            <span className="chapter-number">01 / FOREVER</span>
            <h3>From “hello”<br/>to “where's my other half?”</h3>
            <p>Somehow, between the smiles, silly moments and endless conversations, two ordinary days turned into one extraordinary story.</p>
            <p>We don't remember who fell first. We do know who fell harder: both of us. Obviously.</p>
            <div className="scribble">and the rest<br/>is history <span>♡</span></div>
          </div>
        </div>
      </div>

      <div className="fun-band">
        <div className="fun-star">✳</div><p className="eyebrow">A VERY IMPORTANT SCIENTIFIC TEST</p>
        <h2>Who is the <em>romantic</em> one?</h2>
        <p className="fun-desc">The highly qualified wedding committee (us) has conducted absolutely no research.</p>
        <button className="pill-button light" onClick={() => setJoke(['Verdict: both. One gives hugs, the other steals the blanket.','Verdict: 50% romance, 50% “what do you want to eat?”','Verdict: equal love, unequal selfie count.','Verdict: they are both the problem. And the solution.'][Math.floor(Math.random()*4)])}>Reveal the verdict <Sparkles size={16}/></button>
        <div className="verdict" aria-live="polite">{joke}</div>
      </div>

      <div className="comic-section">
        <div className="comic-heading"><p className="eyebrow">MEET THE MAIN CHARACTERS</p><h2>Two legends.<br/><em>Unlimited comedy.</em></h2></div>
        <div className="comic-cast">
          <motion.div className="comic-card" whileHover={{y:-10,rotate:-2}}>
            <div className="comic-avatar"><img src={photo1} alt="Funny illustrated portrait of the bride" /><span>CEO of<br/>“One More Selfie”</span></div>
            <h3>{wedding.bride}</h3><p>Knows every family function from 2005. Never forgets a WhatsApp forward.</p>
          </motion.div>
          <div className="comic-versus">VS</div>
          <motion.div className="comic-card" whileHover={{y:-10,rotate:2}}>
            <div className="comic-avatar"><img src={photo2} alt="Funny illustrated portrait of the groom" /><span>Professional<br/>Head-Nodder</span></div>
            <h3>{wedding.groom}</h3><p>Has no idea where the keys are. Always knows where dessert is.</p>
          </motion.div>
        </div>
      </div>
      </section>

      <section className="moments-chapter" aria-label="Wedding moments and activities">
      <div className="gallery section-pad" id="moments">
        <div className="section-heading center"><p className="eyebrow">CHAPTER 02 — THE PHOTO EVIDENCE</p><h2>Little moments,<br/><em>big feelings.</em></h2><p>Proof that our camera roll is 90% each other.</p></div>
        <div className="photo-grid">
          <motion.figure whileHover={{rotate:-2,y:-8}}><img src={photo2} alt="Couple portrait" /><figcaption>the classic “just one photo”</figcaption></motion.figure>
          <motion.figure className="photo-tall" whileHover={{rotate:2,y:-8}}><img src={photo3} alt="A playful couple moment" /><figcaption>main character energy</figcaption></motion.figure>
          <motion.figure whileHover={{rotate:-2,y:-8}}><img src={photo4} alt="A sunny selfie together" /><figcaption>sunshine, but make it us</figcaption></motion.figure>
        </div>
        <div className="gallery-foot"><Camera size={16}/> FOUR PHOTOS. A MILLION MEMORIES. ZERO NORMAL POSES.</div>
      </div>

      <section className="experience-grid">
        <div className="invitation-video">
          <div className="video-heading"><p className="eyebrow">THE WEDDING TRAILER</p><h2><em>Play</em> our story</h2></div>
          <div className="video-stage">
            {photos.map((photo,index) => <img key={photo} className={videoStep === index ? 'video-frame active' : 'video-frame'} src={photo} alt={`Wedding trailer frame ${index+1}`} />)}
            <div className="video-vignette" />
            <div className="video-title"><span>{pad(videoStep+1)} / 04</span><strong>{['A match made by destiny','A plot full of laughter','Forever looks good on us','And now… the celebration'][videoStep]}</strong></div>
            <button className="video-play" onClick={() => setVideoPlaying(!videoPlaying)} aria-label={videoPlaying ? 'Pause invitation video' : 'Play invitation video'}>{videoPlaying ? <Pause fill="currentColor"/> : <Play fill="currentColor"/>}</button>
          </div>
        </div>

        <div className="voice-card">
          <div className="voice-icon"><Mic/></div>
          <p className="eyebrow">ಕನ್ನಡ ಆಹ್ವಾನ · KANNADA VOICE INVITE</p>
          <h2>Hear our invitation</h2>
          <p>Let our wedding announcement play aloud in Kannada.</p>
          <button className={`pill-button dark ${voiceSpeaking ? 'speaking' : ''}`} onClick={speakInvitation}>{voiceSpeaking ? 'Speaking…' : 'Play Kannada voice'} <Volume2 size={16}/></button>
        </div>

        <div className="quiz-card">
          <div className="quiz-title"><Trophy/><p className="eyebrow">COUPLE QUIZ · TEST YOUR SOURCES</p></div>
          <h2>Who is more likely to say<br/><em>“Let's get one more snack”?</em></h2>
          <div className="quiz-options">
            {[wedding.bride, wedding.groom, 'Both — obviously'].map(option => <button key={option} className={quizChoice === option ? 'selected' : ''} onClick={() => setQuizChoice(option)}>{option}<span>{quizChoice === option ? '✓' : '→'}</span></button>)}
          </div>
          {quizChoice && <p className="quiz-result" aria-live="polite">Official verdict: <strong>{quizChoice}</strong>. Brunch is safe, dinner is at risk.</p>}
        </div>

        <div className="qr-card">
          <div><p className="eyebrow">SCAN & SHARE</p><h2>Your digital invitation</h2><p>Scan to open this wedding website on any phone.</p></div>
          <div className="qr-box"><img src={qrUrl} alt={`QR code for ${window.location.href}`} /><span><QrCode size={14}/> Wedding QR</span></div>
        </div>
      </section>
      </section>

      <section className="celebration-chapter" aria-label="Wedding celebration details">
      <div className="wishes-section" id="wishes">
        <div className="wishes-copy">
          <p className="eyebrow">THE GUEST WALL</p><h2>Leave a little<br/><em>love behind.</em></h2>
          <form className="wish-form" onSubmit={addWish}>
            <input value={wishName} onChange={event => setWishName(event.target.value)} placeholder="Your name" maxLength={40} required />
            <textarea value={wishMessage} onChange={event => setWishMessage(event.target.value)} placeholder="A blessing, joke or warning…" maxLength={180} required />
            <button className="pill-button dark" type="submit">Post my wish <MessageCircle size={16}/></button>
          </form>
        </div>
        <div className="wish-wall" aria-live="polite">
          {wishes.length === 0 ? <div className="wish-card featured"><span>FROM THE FIRST GUEST</span><p>“May your Wi-Fi be strong and your arguments be short. Congratulations!”</p><strong>— The Wedding Committee</strong></div> : wishes.map(wish => <div className="wish-card" key={wish.id}><p>“{wish.message}”</p><strong>— {wish.name}</strong></div>)}
        </div>
      </div>

      <div className="countdown-section">
        <div className="countdown-orbit orbit-one"/><div className="countdown-orbit orbit-two"/>
        <p className="eyebrow">THE COUNTDOWN TO FOREVER</p><h2>Save the <em>date.</em></h2>
        <div className="countdown">
          {[['DAYS',count.days],['HOURS',count.hours],['MINUTES',count.minutes],['SECONDS',count.seconds]].map(([label,value])=><div className="count-box" key={label}><strong>{pad(value)}</strong><span>{label}</span></div>)}
        </div>
        <p className="count-date">{wedding.dateLabel} <span>✦</span> {wedding.kannadaDate}</p>
      </div>

      <div className="details section-pad" id="details">
        <div className="section-heading"><p className="eyebrow">CHAPTER 03 — THE MAIN EVENT</p><h2>Let's make<br/>some <em>memories.</em></h2></div>
        <div className="details-grid">
          <div className="detail-card">
            <div className="detail-icon"><CalendarDays/></div><p className="eyebrow">WHEN TO SHOW UP</p><h3>{wedding.dateLabel}</h3><p>Monday · {wedding.ceremonyTime}</p><p className="kannada">{wedding.kannadaDate}</p><button className="text-button" onClick={copyDate}>{copied ? <Check size={15}/> : <Copy size={15}/>} {copied ? 'Copied!' : 'Copy date & venue'}</button>
          </div>
          <div className="detail-card venue-card">
            <div className="detail-icon"><MapPin/></div><p className="eyebrow">WHERE THE MAGIC HAPPENS</p><h3>{wedding.venueName}</h3><p>{wedding.venueAddress}</p><button className="pill-button dark" onClick={openMap}>Open Google Maps <ArrowUpRight size={15}/></button>
            <span className="map-hint">Venue details can be updated in <code>src/data.js</code>.</span>
          </div>
          <div className="detail-card">
            <div className="detail-icon"><Stars/></div><p className="eyebrow">DRESS CODE</p><h3>Come as you are.</h3><p>Bring your brightest smile, dancing shoes and appetite. Traditional fits are always welcome!</p><span className="dress-note">EXTRA POINTS FOR EXTRA GLAM ✨</span>
          </div>
        </div>
      </div>

      <div className="map-section">
        <div className="map-copy"><p className="eyebrow">NO “ARE WE THERE YET?” MOMENTS</p><h2>Find your<br/><em>way to us.</em></h2><p>We've saved you a seat. Now let Google Maps do the driving.</p><button className="pill-button dark" onClick={openMap}>Get directions <ArrowUpRight size={16}/></button></div>
        <div className="map-frame"><div className="map-placeholder"><div className="map-pin-large"><MapPin size={34}/></div><strong>Our wedding venue</strong><span>Tap below to open the exact location shared by the couple.</span><button className="pill-button dark" onClick={openMap}>Open shared location <ArrowUpRight size={15}/></button></div><div className="map-label"><MapPin size={16}/><span>Location link provided</span></div></div>
      </div>

      <div className="rsvp-section section-pad" id="rsvp">
        <div className="rsvp-flower">✿</div><p className="eyebrow">CHAPTER 04 — THE HAPPY ENDING (BEGINNING)</p>
        <h2>Our day won't be<br/>the same <em>without you.</em></h2>
        <p>Come for the vows. Stay for the food. Dance like your relatives aren't watching.</p>
        <button className="pill-button light big" onClick={rsvp}>I'll be there! <Heart size={17} fill="currentColor"/></button>
        <span className="rsvp-note">RSVP opens WhatsApp — update the number in src/data.js</span>
      </div>
      </section>

      <footer className="footer">
        <div className="footer-monogram">S <span>♥</span> N</div><p>Made with love, laughter & a little bit of madness.</p><p className="footer-kannada">ನಿಮ್ಮ ಆಗಮನವೇ ನಮಗೆ ಆಶೀರ್ವಾದ.</p><span className="copyright">SEE YOU ON THE DANCE FLOOR · 15.02.2027</span>
      </footer>
    </main>
    <button className="sound-toggle" onClick={toggleMusic} aria-label="Toggle wedding song"><span>{soundOn ? <Volume2 size={17}/> : <VolumeX size={17}/>}</span>{soundOn ? 'Music on' : 'Play song'}</button>
  </div>
}

export default App
