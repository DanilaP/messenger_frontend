import { Button } from 'antd';
import type { IContact } from '../../../../../models/contacts/contacts-interface';
import './delete-contact-form.scss';

interface IDeleteContactFormProps {
    contactInfo: IContact,
    handleCloseModal: () => void,
    handleDeleteContact: (contactId: number) => void,
}

export const DeleteContactForm = ({ 
    contactInfo,
    handleCloseModal, 
    handleDeleteContact
}: IDeleteContactFormProps) => {

    return (
        <div className='delete-contact-form'>
            <div className="content">
                <Button onClick={ () => handleDeleteContact(contactInfo.id) } >
                    Удалить
                </Button>
                <Button onClick={ handleCloseModal }>
                    Отмена
                </Button>
            </div>
        </div>
    );
};