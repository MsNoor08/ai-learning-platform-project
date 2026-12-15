import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../api.js';

export default function Tutor() {
  const { token } = useAuth();
  const [topic, setTopic] = useState('');
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [quiz, setQuiz] = useState(null);
  const [picks, setPicks] = useState({});
  const [result, setResult] = useState(null);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function send(e) {
    e.preventDefault();
    if (!topic.trim() || !input.trim() || busy) return;

    const next = [...messages, { role: 'user', content: input }];
    setMessages(next);
    setInput('');
    setBusy(true);
    setError('');

    try {
      const { reply } = await api('/tutor/ask', {
        method: 'POST',
        token,
        body: { topic: topic.trim(), message: input, history: messages },
      });
      setMessages([...next, { role: 'assistant', content: reply }]);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function startQuiz() {
    if (!topic.trim()) return setError('Add a topic before starting a quiz.');
    setBusy(true);
    setError('');
    setQuiz(null);
    setResult(null);
    setPicks({});
    try {
      const data = await api('/tutor/quiz', { method: 'POST', token, body: { topic: topic.trim() } });
      setQuiz(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function submitQuiz() {
    const correct = quiz.questions.filter((_, i) => picks[i] === quiz.answers[i]).length;
    const score = Math.round((correct / quiz.questions.length) * 100);
    try {
      await api('/progress/result', { method: 'POST', token, body: { topic: topic.trim(), score } });
      setResult({ correct, total: quiz.questions.length, score });
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <h1>Tutor</h1>
      <div className="row">
        <label style={{ flex: 1 }}>
          Topic
          <input
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="e.g. Recursion in JavaScript"
          />
        </label>
        <button className="ghost" onClick={startQuiz} disabled={busy}>
          Quiz me on this
        </button>
      </div>

      {error && <p className="error" role="alert">{error}</p>}

      {quiz && (
        <section className="card" style={{ margin: '1.5rem 0' }} aria-label="Quiz">
          <h2>Quick check: {topic}</h2>
          {quiz.questions.map((q, qi) => (
            <fieldset key={qi} style={{ border: 0, padding: 0, margin: '1rem 0' }}>
              <legend style={{ fontWeight: 600, marginBottom: '.4rem' }}>
                {qi + 1}. {q.question}
              </legend>
              {q.options.map((opt, oi) => (
                <label key={oi} style={{ color: 'var(--ink)', display: 'flex', gap: '.5rem', alignItems: 'center' }}>
                  <input
                    type="radio"
                    name={`q${qi}`}
                    checked={picks[qi] === oi}
                    onChange={() => setPicks({ ...picks, [qi]: oi })}
                    disabled={!!result}
                  />
                  {opt}
                </label>
              ))}
            </fieldset>
          ))}
          {!result ? (
            <button
              onClick={submitQuiz}
              disabled={Object.keys(picks).length < quiz.questions.length}
            >
              Check answers
            </button>
          ) : (
            <p>
              You got {result.correct} of {result.total} right ({result.score}%). Your progress has been updated.
            </p>
          )}
        </section>
      )}

      <section className="chat" aria-label="Conversation">
        {messages.length === 0 && (
          <p style={{ color: 'var(--muted)' }}>
            Enter a topic, then ask a question. The tutor uses your profile to choose its explanations.
          </p>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`bubble ${m.role}`}>{m.content}</div>
        ))}
        {busy && <p style={{ color: 'var(--muted)' }}>Thinking…</p>}
        <div ref={endRef} />
      </section>

      <form onSubmit={send} className="row" style={{ marginTop: '1rem' }}>
        <label style={{ flex: 1 }}>
          Your question
          <textarea
            rows={2}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask anything about this topic"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) send(e);
            }}
          />
        </label>
        <button type="submit" disabled={busy || !topic.trim() || !input.trim()}>
          Ask
        </button>
      </form>
    </>
  );
}
