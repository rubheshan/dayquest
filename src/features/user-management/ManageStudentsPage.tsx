import { useEffect, useState, type FormEvent } from 'react';
import { Button, Card, StatusBadge } from '../../components';
import { useAuth } from '../authentication';
import {
  addToClass,
  changeLevel,
  getStudents,
  removeFromClass,
  renameStudent,
  type StudentAccount,
} from './studentAccountService';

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
    <div className="dq-page">
      <div className="dq-page__header">
        <h1>Manage Students</h1>
        <p>Add students to your class, edit their names and set their learning level.</p>
      </div>

      {message && <div className="dq-feedback" role="status">{message}</div>}
      {error && <div className="dq-error" role="alert">{error}</div>}

      {loading ? (
        <p className="dq-muted">Loading students...</p>
      ) : (
        <>
          <Card title="My class" subtitle="Students assigned to you">
            {myStudents.length === 0 ? (
              <p className="dq-empty">No students in your class yet.</p>
            ) : (
              <ul className="dq-list">
                {myStudents.map((student) => (
                  <li key={student.id} className="dq-list__item">
                    {editingID === student.id ? (
                      <form
                        className="dq-row"
                        onSubmit={(event) => void handleRename(event, student)}
                      >
                        <label className="dq-field">
                          Student name
                          <input
                            value={newName}
                            maxLength={50}
                            onChange={(event) => setNewName(event.target.value)}
                          />
                        </label>
                        <Button type="submit" disabled={busy}>Save</Button>
                        <Button
                          variant="outline"
                          disabled={busy}
                          onClick={() => setEditingID(null)}
                        >
                          Cancel
                        </Button>
                      </form>
                    ) : (
                      <>
                        <div>
                          <strong>{student.name}</strong>
                          <p className="dq-muted">{student.username}</p>
                          <label>
                            Learning level{' '}
                            <select
                              value={student.learningLevel}
                              disabled={busy}
                              onChange={(event) => handleLevel(student, event.target.value)}
                            >
                              {[...new Set([...LEVELS, student.learningLevel])].map((level) => (
                                <option key={level} value={level}>{level}</option>
                              ))}
                            </select>
                          </label>
                        </div>
                        <div className="dq-row">
                          <Button
                            variant="outline"
                            disabled={busy}
                            onClick={() => startEditing(student)}
                          >
                            Edit name
                          </Button>
                          <Button
                            variant="outline"
                            disabled={busy}
                            onClick={() => handleRemove(student)}
                          >
                            Remove
                          </Button>
                        </div>
                      </>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card title="Students without a teacher" subtitle="Add them to your class">
            {unassigned.length === 0 ? (
              <p className="dq-empty">Every student has a teacher.</p>
            ) : (
              <ul className="dq-list">
                {unassigned.map((student) => (
                  <li key={student.id} className="dq-list__item">
                    <div>
                      <strong>{student.name}</strong>
                      <p className="dq-muted">{student.username}</p>
                      <StatusBadge label="No teacher" tone="warning" />
                    </div>
                    <Button disabled={busy} onClick={() => handleAdd(student)}>
                      Add to my class
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </>
      )}
    </div>
  );
}