import { Fragment } from 'react/jsx-runtime';
import { ContactsListItem } from '../contacts-list-item/contacts-list-item';
import type { IContact } from '../../../../../models/contacts/contacts-interface';
import type { Dispatch, SetStateAction } from 'react';
import './contacts-list.scss';

interface IContactsListProps {
    contacts: IContact[],
    handleOpenModal: (modalName: string) => void,
    setCurrentContact: Dispatch<SetStateAction<IContact | null>>
}

export const ContactsList = ({ 
    contacts, 
    handleOpenModal,
    setCurrentContact
}: IContactsListProps) => {
    
    return (
        <div className='contacts-list'>
            {
                contacts.map(el => {
                    return (
                        <Fragment key = { el.id }>
                            <ContactsListItem 
                                contact = { el } 
                                handleOpenModal = { handleOpenModal }
                                setCurrentContact = { setCurrentContact }
                            />
                        </Fragment>
                    )
                })
            }
        </div>
    );
};