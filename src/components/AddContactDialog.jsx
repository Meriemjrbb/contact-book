import { useRef } from "react";

export default function AddContactDialog({ onAdd }) {
  const dialog = useRef(null);

  function handleSubmit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const nameInput = event.currentTarget.elements.namedItem("name");
    const name = data.get("name").trim();

    if (!name) {
      nameInput.setCustomValidity("Saisissez le nom du contact.");
      nameInput.reportValidity();
      return;
    }

    onAdd({
      name,
      email: data.get("email").trim(),
      phone: data.get("phone").trim(),
      address: { city: data.get("city").trim() },
      company: { name: data.get("company").trim() },
    });
    dialog.current.close();
  }

  return (
    <>
      <button type="button" className="add-contact" onClick={() => dialog.current.showModal()}>
        Ajouter un contact
      </button>
      <dialog
        ref={dialog}
        className="contact-dialog"
        aria-labelledby="add-contact-title"
        onClose={() => dialog.current.querySelector("form").reset()}
      >
        <h2 id="add-contact-title">Ajouter un contact</h2>
        <form onSubmit={handleSubmit}>
          <label>Nom complet <input name="name" required autoFocus onChange={(event) => event.target.setCustomValidity("")} /></label>
          <label>Adresse e-mail <input name="email" type="email" required /></label>
          <label>Téléphone <input name="phone" type="tel" /></label>
          <label>Ville <input name="city" /></label>
          <label>Entreprise <input name="company" /></label>
          <div className="dialog-actions">
            <button type="button" onClick={() => dialog.current.close()}>Annuler</button>
            <button type="submit">Enregistrer</button>
          </div>
        </form>
      </dialog>
    </>
  );
}
