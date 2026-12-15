import { useEffect, useState } from 'react';
import { getContacts } from '../../../models/contacts/contacts-api';
import { ContactsList } from './components/contacts-list/contacts-list';
import { Header } from './components/header/header';
import type { IContact } from '../../../models/contacts/contacts-interface';
import './contacts-modal.scss';

export const ContactsModal = () => {

    const [contacts, setContacts] = useState<IContact[]>([]);

    useEffect(() => {
        getContacts()
        .then((res) => {
            setContacts(res.data.contacts);
        })
        .catch(error => console.error(error));
    }, []);

    return (
        <div className='contacts-modal'>
            <Header contactsCount={ contacts.length } />
            <ContactsList contacts={ contacts } />
        </div>
    );
};