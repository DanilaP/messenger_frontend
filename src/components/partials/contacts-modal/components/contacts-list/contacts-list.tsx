import type { IContact } from '../../../../../models/contacts/contacts-interface';
import { ContactsListItem } from '../contacts-list-item/contacts-list-item';
import './contacts-list.scss';

interface IContactsListProps {
    contacts: IContact[]
}

export const ContactsList = ({ contacts }: IContactsListProps) => {
    
    return (
        <div className='contacts-list'>
            {
                contacts.map(el => {
                    return <ContactsListItem key = { el.id } contact={ el } />
                })
            }
        </div>
    );
};