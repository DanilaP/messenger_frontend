import { Modal } from 'antd';
import { useState } from 'react';
import type { IChatMessageSenderWithRole } from '../../../../../../../models/chats/chats-interface';
import ProfileModal from '../../../../../profile-modal/profile-modal';
import './member-card.scss';

interface IMemberCardProps {
    member: IChatMessageSenderWithRole
}

export const MemberCard = ({ member } : IMemberCardProps) => {

    const [modal, setModal] = useState<boolean>(false);

    const handleChangeModalVisibility = () => {
        setModal(!modal);
    }

    return (
        <div className='member-card'>
            <div 
                onClick={ handleChangeModalVisibility }
                style={{ backgroundImage: `url(${ import.meta.env.VITE_APP_SERVER_API }${ member.avatar })` }} 
                className="member-avatar"
            >
            </div>
            <div className="member-name-and-surname">
                <div className="member-name">{ member.name }</div>
                <div className="member-surname">{ member.surname }</div>
            </div>
            <div className="member-role">{ member.role }</div>
            {
                <Modal
                    centered
                    destroyOnHidden
                    footer={ null }
                    open={ modal }
                    onCancel={ handleChangeModalVisibility }
                >
                    <ProfileModal userId={ member.id } />
                </Modal>
            }
        </div>
    );
};