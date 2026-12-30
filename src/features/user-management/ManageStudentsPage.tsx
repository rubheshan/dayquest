import { useEffect, useState, type FormEvent } from 'react';
import { Button } from '../../components';
import { useAuth } from '../authentication';
import {
  addToClass,
  changeLevel,
  getStudents,
  removeFromClass,
  renameStudent,
  type StudentAccount,
} from './studentAccountService';
import '../../styles/wall.css';
import './students.css';

const LEVELS = ['beginner', 'intermediate'];

export function ManageStudentsPage() {
  const { user } = useAuth();
  const teacherID = user?.teacherID ?? null;

  const [students, setStudents] = useState<StudentAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [editingID, setEditingID] = useState<string | null>(null);
  const [newName, setNewName] = useState('');

  // Load the students when the page opens.
  useEffect(() => {
    let active = true;
    getStudents()
      .then((list) => {
        if (active) setStudents(list);
      })
      .catch((err: Error) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Save a change, then update the list on screen. Returns true if it worked.
  async function save(
    student: StudentAccount,
    action: () => Promise<void>,
    changes: Partial<StudentAccount>,
    successMessage: string,
  ): Promise<boolean> {
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      await action();
      setStudents((list) =>
        list.map((item) => (item.id === student.id ? { ...item, ...changes } : item)),
      );
      setMessage(successMessage);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
      return false;
    } finally {
      setBusy(false);
    }
  }

  function handleAdd(student: StudentAccount) {
    if (!teacherID) return;
    void save(
      student,
      () => addToClass(student.id, teacherID),
      { teacherID },
      `${student.name} was added to your class.`,
    );
  }

  function handleLevel(student: StudentAccount, level: string) {
    if (!teacherID) return;
    void save(
      student,
      () => changeLevel(student.id, teacherID, level),
      { learningLevel: level },
      `${student.name} is now ${level}.`,
    );
  }

  function handleRemove(student: StudentAccount) {
    void save(
      student,
      () => removeFromClass(student.id),
      { teacherID: null },
      `${student.name} was removed from your class.`,
    );
  }

  function startEditing(student: StudentAccount) {
    setEditingID(student.id);
    setNewName(student.name);
    setMessage(null);
    setError(null);
  }

  async function handleRename(event: FormEvent, student: StudentAccount) {
    event.preventDefault();
    const name = newName.trim();
    if (!name) {
      setError('Please type a name.');
      return;
    }
    const saved = await save(
      student,
      () => renameStudent(student.id, name),
      { name },
      `The name was changed to ${name}.`,
    );
    if (saved) setEditingID(null);
  }

  const myStudents = students.filter((student) => student.teacherID === teacherID);
  const unassigned = students.filter((student) => student.teacherID === null);

  return (
    <div className="wall" data-light="class">
      <header className="wall-top">
        <h1>Manage Students</h1>
        <p>Add students to your class, edit their names and set their learning level.</p>
      </header>

      {message && <div className="dq-feedback" role="status">{message}</div>}
      {error && <div className="dq-error" role="alert">{error}</div>}

      {loading ? (
        <p className="wall-wait">Loading students...</p>
      ) : (
        <div className="wall-sheets">
          <section className="sheet" aria-labelledby="my-class">
            <h2 id="my-class">My class</h2>
            {myStudents.length === 0 ? (
              <p>No students in your class yet.</p>
            ) : (
              <ul className="roll">
                {myStudents.map((student) => (
                  <li key={student.id}>
                    {editingID === student.id ? (
                      <form
                        className="roll-edit"
                        onSubmit={(event) => void handleRename(event, student)}
                      >
                        <label className="dq-field">
                          Student name
                          <input
                            value={newName}
                            maxLength={50}
                            autoFocus
                            onChange={(event) => setNewName(event.target.value)}
                          />
                        </label>
                        <Button type="submit" disabled={busy}>Save</Button>
                        <button
                          type="button"
                          className="dq-textlink"
                          disabled={busy}
                          onClick={() => setEditingID(null)}
                        >
                          Cancel
                        </button>
                      </form>
                    ) : (
                      <>
                        <div className="roll-name">
                          <strong>{student.name}</strong>
                          <span>{student.username}</span>
                        </div>
                        <label className="roll-level">
                          <span className="dq-sr">Learning level</span>
                          <select
                            value={student.learningLevel}
                            disabled={busy}
                            onChange={(event) => handleLevel(student, event.target.value)}
                          >
                            {[...new Set([...LEVELS, student.learningLevel])].map((level) => (
                              <option key={level} value={level}>
                                {level.charAt(0).toUpperCase() + level.slice(1)}
                              </option>
                            ))}
                          </select>
                        </label>
                        <div className="roll-actions">
                          <button
                            type="button"
                            className="dq-textlink"
                            disabled={busy}
                            onClick={() => startEditing(student)}
                          >
                            Edit name
                          </button>
                          <button
                            type="button"
                            className="dq-textlink"
                            disabled={busy}
                            onClick={() => handleRemove(student)}
                          >
                            Remove
                          </button>
                        </div>
                      </>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="sheet waiting" aria-labelledby="waiting">
            <h2 id="waiting">Waiting for a class</h2>
            {unassigned.length === 0 ? (
              <p>Every student has a teacher.</p>
            ) : (
              <ul className="roll">
                {unassigned.map((student) => (
                  <li key={student.id}>
                    <div className="roll-name">
                      <strong>{student.name}</strong>
                      <span>{student.username}</span>
                    </div>
                    <Button disabled={busy} onClick={() => handleAdd(student)}>
                      Add to my class
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
