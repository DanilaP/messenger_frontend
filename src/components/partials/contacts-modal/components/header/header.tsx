import { Button } from "antd";
import { RiContactsBookFill } from "react-icons/ri";
import './header.scss';

interface IHeaderProps {
    contactsCount: number,
}

export const ContactsHeader = ({ contactsCount }: IHeaderProps) => {
    return (
        <div className='contacts-header'>
            <RiContactsBookFill color="var(--default-color)" fontSize={20} />
            <div className="contacts-count">Всего контактов: { contactsCount }</div>
            <div className="add-contacts">
                <Button className="add-contacts-button">Добавить</Button>
            </div>
        </div>
    );
};