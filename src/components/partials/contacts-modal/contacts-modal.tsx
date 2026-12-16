import { useEffect, useState } from 'react';
import { deleteContact, getContacts } from '../../../models/contacts/contacts-api';
import { ContactsList } from './components/contacts-list/contacts-list';
import { ContactsHeader } from './components/header/header';
import { Modal } from 'antd';
import { DeleteContactForm } from './components/delete-contact-form/delete-contact-form';
import type { IContact } from '../../../models/contacts/contacts-interface';
import './contacts-modal.scss';

export const ContactsModal = () => {

    const [modalInfo, setModalInfo] = useState<{
        modalName: string,
        isOpen: boolean
    }>({ modalName: "", isOpen: false });

    const [contacts, setContacts] = useState<IContact[]>([]);
    const [currentContact, setCurrentContact] = useState<IContact | null>(null);

    const handleOpenModal = (modalName: string) => {
        setModalInfo({
            modalName,
            isOpen: true
        });
    };

    const handleCloseModal = () => {
        setModalInfo({
            modalName: "",
            isOpen: false
        });
        setCurrentContact(null);
    };

    const handleDeleteContact = async (contactId: number) => {
        deleteContact(contactId)
        .then(() => {
            setContacts(contacts.filter(el => el.id !== contactId));
            handleCloseModal();
        })
        .catch(error => console.error(error));
    };

    useEffect(() => {
        getContacts()
        .then((res) => {
            setContacts(res.data.contacts);
        })
        .catch(error => console.error(error));
    }, []);

    return (
        <div className='contacts-modal'>
            <ContactsHeader contactsCount = { contacts.length } />
            <ContactsList 
                contacts = { contacts } 
                handleOpenModal = { handleOpenModal }
                setCurrentContact = { setCurrentContact }
            />
            { 
                modalInfo.modalName === "DeleteContactModal" && currentContact &&
                    <Modal
                        centered
                        destroyOnHidden
                        title = { `Вы уверены, что хотите удалить контакт "${ currentContact.contactName }"?` }
                        footer = { null }
                        open = { modalInfo.isOpen }
                        onCancel = { handleCloseModal }
                    >
                        <DeleteContactForm 
                            contactInfo = { currentContact }
                            handleCloseModal = { handleCloseModal } 
                            handleDeleteContact = { handleDeleteContact }
                        />
                    </Modal>
            }
        </div>
    );
};