import { Dropdown, type MenuProps } from 'antd';
import { MdDelete } from 'react-icons/md';
import { FaUserEdit } from "react-icons/fa";
import type { IContact } from '../../../../../models/contacts/contacts-interface';
import './contacts-list-item.scss';

interface IContactsListItemProps {
    contact: IContact
}

export const ContactsListItem = ({ contact }: IContactsListItemProps) => {

    const items: MenuProps["items"] = [
        {
            type: "group",
            label: contact.contactName,
            children: [
                {
                    label: "Изменить",
                    key: "1",
                    icon: <FaUserEdit />,
                },
                {
                    label: "Удалить",
                    key: "2",
                    icon: <MdDelete />,
                },
            ],
        },
    ];

    const handleContactClick: MenuProps["onClick"] = (info) => {
        info.domEvent.stopPropagation();
        const { key } = info;
        if (key === "1") {
            console.log("1")
        }
        if (key === "2") {
            console.log("2");
        }
    };

    return (
        <Dropdown 
            menu={{
                items,
                onClick: handleContactClick,
                style: { backgroundColor: 'black' },
            }}
            trigger={ ["contextMenu"] }
        >
            <div className='contacts-list-item'>
                <div className="contact-avatar">
                    <div 
                        style={{ backgroundImage: `url(${import.meta.env.VITE_APP_SERVER_API}${ contact.userInfo.avatar })` }} 
                        className='avatar' 
                    />
                </div>
                <div className="contact-main-info">
                    <div className="contact-name">{ contact.contactName }</div>
                    <div className="contact-username">@{ contact.userInfo.username }</div>
                </div>
            </div>
        </Dropdown>
    );
};