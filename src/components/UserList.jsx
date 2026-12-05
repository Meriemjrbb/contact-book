import { useState, useEffect } from "react";
import axios from "axios";
import AddContactDialog from "./AddContactDialog";
import UserCard from "./UserCard";
import tunisianProfiles from "../tunisianProfiles";

const API_URL = "https://jsonplaceholder.typicode.com/users";
const STORAGE_KEY = "contact-book:local-contacts";
const DELETED_IDS_KEY = "contact-book:deleted-api-ids";

function readStoredArray(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

export default function UserList() {
  const [users, setUsers] = useState([]);
  const [localContacts, setLocalContacts] = useState(() => readStoredArray(STORAGE_KEY));
  const [deletedIds, setDeletedIds] = useState(() => readStoredArray(DELETED_IDS_KEY));
  const [storageError, setStorageError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [search, setSearch] = useState("");
  const [attempt, setAttempt] = useState(0); // permet de réessayer

  useEffect(() => {
    setLoading(true);
    setError(false);
    axios
      .get(API_URL)
      .then((response) =>
        // On garde les données de l'API, mais on remplace identité et coordonnées par des profils tunisiens
        setUsers(response.data.map((u) => {
          const t = tunisianProfiles[u.id];
          return t ? { ...u, name: t.name, email: t.email, phone: t.phone, address: { ...u.address, city: t.city }, company: { ...u.company, name: t.company } } : u;
        }))
      )
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [attempt]);

  function saveToStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }

  function addContact(contact) {
    const id = Math.max(Date.now(), (localContacts[0]?.id ?? 0) + 1);
    const nextContacts = [{ ...contact, id }, ...localContacts];
    saveToStorage(STORAGE_KEY, nextContacts);
    setLocalContacts(nextContacts);
    setSearch("");
  }

  function deleteContact(contact) {
    if (!window.confirm(`Supprimer le contact « ${contact.name} » ?`)) return;

    if (localContacts.includes(contact)) {
      const nextContacts = localContacts.filter((entry) => entry.id !== contact.id);
      saveToStorage(STORAGE_KEY, nextContacts);
      setLocalContacts(nextContacts);
    } else {
      const nextDeletedIds = [...deletedIds, contact.id];
      saveToStorage(DELETED_IDS_KEY, nextDeletedIds);
      setDeletedIds(nextDeletedIds);
    }
  }

  const contacts = [...localContacts, ...users.filter((user) => !deletedIds.includes(user.id))];
  const filtered = contacts.filter((u) => u.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <section>
      <div className="toolbar">
        <input type="search" placeholder="Rechercher un contact par nom…" value={search} onChange={(e) => setSearch(e.target.value)} />
        <p className="count">
          <b>{contacts.length}</b> contacts au total
          {search && <> · <b>{filtered.length}</b> trouvé{filtered.length > 1 ? "s" : ""}</>}
        </p>
        <AddContactDialog onAdd={addContact} />
      </div>
      {storageError && <p role="status">Le navigateur n’a pas pu sauvegarder les modifications pour la prochaine visite.</p>}
      {loading && <p className="state" role="status">Chargement des contacts…</p>}
      {error && (
        <div className="state error">
          <p>Les contacts de l’API n'ont pas pu être récupérés. Vérifiez votre connexion internet.</p>
          <button onClick={() => setAttempt(attempt + 1)}>Réessayer</button>
        </div>
      )}
      {filtered.length === 0 ? (
        !loading && (search || !error) && (
          <p className="state">{search ? <>Aucun contact ne correspond à « {search} ».</> : "Aucun contact."}</p>
        )
      ) : (
        <div className="grid">
          {filtered.map((u) => (
            <UserCard key={u.id} id={u.id} name={u.name} email={u.email} phone={u.phone} city={u.address.city} company={u.company.name} onDelete={() => deleteContact(u)} />
          ))}
        </div>
      )}
    </section>
  );
}
