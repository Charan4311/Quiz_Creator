import { Link } from 'react-router-dom';
import { FiMessageSquare, FiFileText, FiBarChart2, FiTarget, FiZap, FiShield, FiArrowRight } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import '../styles/components.css';

const features = [
  { icon: FiMessageSquare, title: 'Prompt-Based Generation', desc: 'Type any topic and get a fully-formed quiz instantly. Powered by Llama 3 on Groq.' },
  { icon: FiFileText, title: 'PDF Upload', desc: 'Upload any study material as PDF and generate quiz questions directly from the content.' },
  { icon: FiBarChart2, title: 'Analytics & History', desc: 'Track your performance, review past quizzes, and export results as PDF or CSV.' },
  { icon: FiTarget, title: 'Multiple Question Types', desc: 'MCQ, True/False, and Short Answer questions with explanations for every answer.' },
  { icon: FiZap, title: 'Instant Results', desc: 'Get scored immediately with detailed right/wrong breakdowns and explanations.' },
  { icon: FiShield, title: 'Admin Dashboard', desc: 'Full admin panel for managing users, monitoring activity, and moderating quizzes.' },
];

const Home = () => {
  const { user } = useAuth();

  return (
    <div className="home-page">
      <section className="hero">
        <div>
          <div className="hero-badge"><FiZap style={{ marginRight: 4, display: 'inline' }} /> Powered by Llama 3 on Groq API</div>
          <h1>
            Generate AI Quizzes<br />
            <span className="gradient-text">Instantly</span>
          </h1>
          <p>Create intelligent quizzes from any topic or PDF in seconds. The fastest way to study, teach, and test knowledge.</p>
          <div className="hero-actions">
            {user ? (
              <>
                <Link to="/generate"><button className="btn btn-primary btn-lg"><FiZap style={{ marginRight: 6 }} /> Generate Quiz</button></Link>
                <Link to="/dashboard"><button className="btn btn-secondary btn-lg"><FiBarChart2 style={{ marginRight: 6 }} /> Dashboard</button></Link>
              </>
            ) : (
              <>
                <Link to="/register"><button className="btn btn-primary btn-lg"><FiArrowRight style={{ marginRight: 6 }} /> Get Started Free</button></Link>
                <Link to="/login"><button className="btn btn-secondary btn-lg">Login</button></Link>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="features">
        <div className="features-title">
          <h2>Everything you need to create great quizzes</h2>
          <p>From generation to results — a complete quiz platform</p>
        </div>
        <div className="features-grid">
          {features.map((f, i) => {
            const Icon = f.icon;
            return (
              <div key={i} className="feature-card">
                <div className="feature-icon"><Icon size={32} /></div>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default Home;
