import { useSelector } from "react-redux";
import { useCallback, useEffect, useRef, useState } from "react";
import { deleteDialog, getDialogInfo, getDialogsList } from "../../../models/dialogs/dialogs-api";
import { useLocation, useNavigate, useParams } from "react-router";
import { Modal } from "antd";
import { deleteChat, getChatInfoById, getChatsList } from "../../../models/chats/chats-api";
import type { IDialog, IMessage } from "../../../models/dialogs/dialogs-interface";
import type { RootState } from "../../../stores/root/root";
import type { IFile } from "../../../interfaces/files";
import type { IChat, IChatMessage, IGetChatResponse } from "../../../models/chats/chats-interface";
import DialogsList from "./components/dialogs-list/dialogs-list";
import Dialog from "./components/dialog/dialog";
import Loader from "../../partials/loader/loader";
import ProfileModal from "../../partials/profile-modal/profile-modal";
import moment from "moment";
import "./dialogs.scss";

export interface IChatsAndDialogsList {
	id: number,
	type: "dialog" | "chat",
	name: string, 
	image: string, 
	lastMessage: {
		id: number,
		text: string,
		date: string
	} | null
}

const Dialogs = () => {
    
	const { id } = useParams<{ id: string }>();
	const location = useLocation();
	const currentType = useRef<string>(null);
	const [dialogsList, setDialogsList] = useState<IChatsAndDialogsList[]>([]);
	const [filteredDialogsList, setFilteredDialogsList] = useState<IChatsAndDialogsList[]>([]);
	const [dialogInfo, setDialogInfo] = useState<IDialog | null>(null);
	const [chatInfo, setChatInfo] = useState<IChat | null>(null);
	const [currentReplyMessage, setCurrentReplyedMessage] = useState<IMessage | null>(null);
	const [scrollToMessageRequest, setScrollToMessageRequest] = useState<{ messageId: number; token: number } | null>(null);
	const [isLoading, setIsLoading] = useState<boolean>(false);
	const [isMobile, setIsMobile] = useState<boolean>(false);
	const [userProfileModalInfo, setUserProfileModalInfo] = useState<{ open: boolean}>({ open: false });
	const [isDialogListUpdatingAllowed, setIsDialogListUpdatingAllowed] = useState<boolean>(true);
	const user = useSelector((state: RootState) => state.user.user);
	const scrollRequestTokenRef = useRef(0);
	const navigate = useNavigate();

	const handleSendMessage = (message: IMessage | IChatMessage) => {
		if (dialogInfo) {
			setDialogInfo({
				...dialogInfo,
				messages: [...dialogInfo.messages, message]
			});
		}
		else if (chatInfo) {
			setChatInfo({
				...chatInfo,
				messages: [...chatInfo.messages, message]
			});
		}
		handleUpdateLastMessageBeforeSending(message);
	};

	const handleDeleteMessage = (messagesIds: number[]) => {
		if (dialogInfo) {
			const updatedDialogInfo = {
				...dialogInfo,
				messages: dialogInfo.messages.filter(message => {
					if (messagesIds.find(id => message.id === id)) {
						return false;
					}
					return true;
				})
			};
			setDialogInfo(updatedDialogInfo);
			handleUpdateLastMessageBeforeDeleting(updatedDialogInfo);
		}
		else if (chatInfo) {
			const updatedChatInfo = {
				...chatInfo,
				messages: chatInfo.messages.filter(message => {
					if (messagesIds.find(id => message.id === id)) {
						return false;
					}
					return true;
				})
			};
			setChatInfo(updatedChatInfo);
			handleUpdateLastMessageBeforeDeleting(updatedChatInfo);
		}
	};

	const handleChangeMessage = (message: IMessage, files: IFile[]) => {
		if (dialogInfo) {
			const updatedDialogInfo = {
				...dialogInfo,
				messages: dialogInfo.messages.map(msg => {
					if (msg.id === message.id) {
						return {
							...msg,
							text: message.text,
							files: files
						};
					}
					return msg;
				})
			};
			setDialogInfo(updatedDialogInfo);
			handleUpdateLastMessageBeforeChanging(message, updatedDialogInfo);
		}
		else if (chatInfo) {
			const updatedChatInfo = {
				...chatInfo,
				messages: chatInfo.messages.map(msg => {
					if (msg.id === message.id) {
						return {
							...msg,
							text: message.text,
							files: files
						};
					}
					return msg;
				})
			};
			setChatInfo(updatedChatInfo);
			handleUpdateLastMessageBeforeChanging(message, updatedChatInfo);
		}
	};
	
	const handleChooseMessageForReplying = (message: IMessage | null) => {
		setCurrentReplyedMessage(message);
	};

	const handleScrollToMessage = (messages: IMessage[], targetMessageId: number) => {
		if (dialogInfo) {
			setDialogInfo(prev => {
				if (!prev) return prev;
				return {
					...prev,
					messages
				};
			});
		}
		else if (chatInfo) {
			setChatInfo(prev => {
				if (!prev) return prev;
				return {
					...prev,
					messages
				};
			});
		}
		scrollRequestTokenRef.current += 1;
		setScrollToMessageRequest({
			messageId: targetMessageId,
			token: scrollRequestTokenRef.current
		});
	};

	const handleScrollToMessageHandled = () => {
		setScrollToMessageRequest(null);
	};

	const handleUpdateLastMessageBeforeChanging = (message: IMessage, updatedDialogInfo: IDialog | IChat) => {
		const lastDialogMessage = updatedDialogInfo.messages[updatedDialogInfo.messages.length - 1];
		setFilteredDialogsList(prev => {
			const updatedList = prev.map(dialogListItem => {
				if (dialogListItem.id === dialogInfo?.id) {
					if (lastDialogMessage) {
						if (lastDialogMessage.id === message.id) {
							return {
								...dialogListItem,
								lastMessage: {
									id: lastDialogMessage.id,
									text: message.text !== "" ? message.text : "Файл",
									date: message.date
								}
							};
						}
					}
					return dialogListItem;
				}
				return dialogListItem;
			});
			return handleSortDialogsListByLastMessageDate(updatedList);
		});
	};

	const handleUpdateLastMessageBeforeSending = (message: IMessage) => {
		if (dialogInfo || chatInfo) {
			setFilteredDialogsList(prev => {
				const updatedList = prev.map(dialogListItem => {
					if (dialogListItem.id === dialogInfo?.id || dialogListItem.id === chatInfo?.id) {
						return {
							...dialogListItem,
							lastMessage: {
								id: message.id,
								text: message.text !== "" ? message.text : "Файл",
								date: message.date
							}
						};
					}
					return dialogListItem;
				});
				return handleSortDialogsListByLastMessageDate(updatedList);
			});
		}
	};

	const handleUpdateLastMessageBeforeDeleting = (dialogInfo: IDialog | IChat) => {
		const lastMessage = dialogInfo.messages.sort()[dialogInfo.messages.length - 1] || null;
		setFilteredDialogsList(prev => {
			const updatedList = prev.map(dialogListItem => {
				if (dialogListItem.id === dialogInfo?.id) {
					return {
						...dialogListItem,
						lastMessage: lastMessage 
							? {
								id: lastMessage.id,
								text: lastMessage.text !== "" ? lastMessage.text : "Файл",
								date: lastMessage.date
							}
							: null
					};
				}
				return dialogListItem;
			});
			return handleSortDialogsListByLastMessageDate(updatedList);
		});
	};

	const handleSortDialogsListByLastMessageDate = (
		currentDialogList: IChatsAndDialogsList[]
	) => {
		const DATE_FORMAT = 'DD.MM.YYYY HH:mm:ss';
		const result = [...currentDialogList];

		result.sort((a, b) => {
			const hasMessageA = a.lastMessage != null;
			const hasMessageB = b.lastMessage != null;

			// Чаты без lastMessage — всегда в самом верху
			if (!hasMessageA && !hasMessageB) return 0;
			if (!hasMessageA) return -1;
			if (!hasMessageB) return 1;

			// Оба имеют lastMessage — сравниваем даты по убыванию
			const dateA = a.lastMessage!.date
				? moment(a.lastMessage!.date, DATE_FORMAT, true)
				: null;
			const dateB = b.lastMessage!.date
				? moment(b.lastMessage!.date, DATE_FORMAT, true)
				: null;

			const isValidA = dateA?.isValid() ?? false;
			const isValidB = dateB?.isValid() ?? false;

			if (isValidA && isValidB) {
				return dateB!.valueOf() - dateA!.valueOf();
			}
			if (isValidA) return -1;
			if (isValidB) return 1;
			return 0;
		});

		return result;
	};

	const handleGetNextMessages = async (mode: "prev" | "next") => {
		if (!dialogInfo && !chatInfo) return;
		let currentMessage = null;
		if (mode === "prev") {
			currentMessage = dialogInfo?.messages[0] || chatInfo?.messages[0];
		}
		else if (mode === "next") {
			currentMessage = 
				dialogInfo?.messages[dialogInfo?.messages.length - 1] || chatInfo?.messages[chatInfo?.messages.length - 1];
		}
		if (dialogInfo) {
			const dialogRes = await getDialogInfo(Number(id), currentMessage?.id, mode);
			if (dialogRes.data.dialog.messages.length !== 0) {
				if (isDialogListUpdatingAllowed) {
					setDialogInfo(prev => {
						if (!prev) return prev;
						return {
							...prev,
							messages: 
								mode === "prev" 
									? [...dialogRes.data.dialog.messages, ...prev.messages]
									: [...prev.messages, ...dialogRes.data.dialog.messages]
						};
					});
				}
			}
		}
		else if (chatInfo) {
			const chatRes: IGetChatResponse = await getChatInfoById(Number(id), mode, currentMessage?.id);
			if (chatRes.data.chat.messages.length !== 0) {
				if (isDialogListUpdatingAllowed) {
					setChatInfo(prev => {
						if (!prev) return prev;
						return {
							...prev,
							messages: 
								mode === "prev" 
									? [...chatRes.data.chat.messages, ...prev.messages]
									: [...prev.messages, ...chatRes.data.chat.messages]
						};
					});
				}
			}
		}
	};

	const handleFetchDataBeforeScrollToBottom = useCallback(async () => {
		setIsDialogListUpdatingAllowed(false);
		if (dialogInfo) {
			const dialogRes = await getDialogInfo(Number(id));
			if (dialogRes.data.dialog.messages.length !== 0) {
				if (dialogInfo) {
					setDialogInfo({
						...dialogInfo,
						messages: dialogRes.data.dialog.messages
					});
					setIsDialogListUpdatingAllowed(true);
				}
			}
		}
		else if (chatInfo) {
			const chatRes: IGetChatResponse = await getChatInfoById(Number(id));
			if (chatRes.data.chat.messages.length !== 0) {
				setChatInfo({
					...chatInfo,
					messages: chatRes.data.chat.messages
				});
				setIsDialogListUpdatingAllowed(true);
			}
		}
	}, [dialogInfo, id, chatInfo]);

	const handleChangeDialog = (dialogId: number, type: "chat" | "dialog") => {
		if (type === "chat") {
			navigate(`/main/chats/${dialogId}`);
		}
		else if (type === "dialog") {
			navigate(`/main/dialogs/${dialogId}`);
		}
		if (id !== dialogId.toString()) {
			setChatInfo(null);
			setDialogInfo(null);
		}
	};

	const handleChangeProfileModalVisibility = () => {
		setUserProfileModalInfo({
			...userProfileModalInfo,
			open: !userProfileModalInfo.open
		});
	};

	const handleAddNewChat = (chat: Partial<IChatsAndDialogsList>) => {
		const newChatInfo = {
			id: chat.id || 0,
			type: "chat" as "chat",
			name: chat.name || "",
			image: chat.image || "",
			lastMessage: null
		};
		const sortedData = handleSortDialogsListByLastMessageDate([...dialogsList, newChatInfo]);
		setFilteredDialogsList(sortedData);
		setDialogsList(sortedData);
	};

	const handleSeatchDialog = (value: string) => {
		if (value === "") {
			setFilteredDialogsList(dialogsList);
		}
		else {
			setFilteredDialogsList(() => {
				return dialogsList.filter(el => el.name.toLowerCase().includes(value.toLowerCase()));
			});
		}
	};	

	const handleDeleteChatOrDialog = async (info: IChatsAndDialogsList) => {
		let isDeleted = false;
		try {
			if (info.type === "dialog") {
				await deleteDialog(info.id)
				.then(() => {
					if (dialogInfo && dialogInfo.id === info.id) {
						setDialogInfo(null);
					}
					isDeleted = true;
				})
				.catch(error => console.log(error));
			}
			else if (info.type === "chat") {
				await deleteChat(info.id)
				.then(() => {
					if (chatInfo && chatInfo.id === info.id) {
						setChatInfo(null);
					}
					isDeleted = true;
				})
				.catch(error => console.log(error));
			}
		}
		catch (error) {
			console.log(error);
		}
		finally {
			if (isDeleted) {
				isDeleted = false;
				setFilteredDialogsList(filteredDialogsList.filter(el => !(el.type === info.type && el.id === info.id)));
				setDialogsList(dialogsList.filter(el => !(el.type === info.type && el.id === info.id)));
			}
		}
	}

	useEffect(() => {
		setUserProfileModalInfo({ open: false });
		if (location.pathname.includes("/main/dialogs")) {
			currentType.current = "dialog";
		}
		else if (location.pathname.includes("/main/chats")) {
			currentType.current = "chat";
		}
		const fetchData = async () => {
			setIsLoading(false);
			try {
				const [chatsRes, dialogsRes] = await Promise.all([
					getChatsList(),
					getDialogsList()
				]);
				const modifiedDialogsRes: IChatsAndDialogsList[] = dialogsRes.data.dialogs.map(dialog => {
					return {
						id: dialog.id,
						name: `${dialog.opponent.name} ${dialog.opponent.surname}`,
						image: dialog.opponent.avatar,
						lastMessage: dialog.lastMessage,
						type: "dialog"
					};
				});
				const modifiedChatsRes: IChatsAndDialogsList[] = chatsRes.data.chats.map(chat => {
					return {
						...chat,
						type: "chat"
					};
				});
				const finalDialogsAndChatsList = [...modifiedDialogsRes, ...modifiedChatsRes];
				const sortedData = handleSortDialogsListByLastMessageDate(finalDialogsAndChatsList);
				setDialogsList(sortedData);
				setFilteredDialogsList(sortedData);

				if (id) {
					if (isDialogListUpdatingAllowed) {
						if (currentType.current === "dialog") {
							const dialogRes = await getDialogInfo(Number(id));
							setDialogInfo({
								id: dialogRes.data.dialog.id,
								messages: dialogRes.data.dialog.messages,
								opponent: dialogRes.data.dialog.opponent,
							});
							setChatInfo(null);
						}
						else if (currentType.current === "chat") {
							const chatRes = await getChatInfoById(Number(id));
							setChatInfo(chatRes.data.chat);
							setDialogInfo(null);
						}
					}
				}
			} 
			catch {
				setDialogInfo(null);
				setChatInfo(null);
			} 
			finally {
				setIsLoading(true);
			}
		};
		fetchData();
	}, [id]);

	useEffect(() => {
		const handleResize = () => {
			setIsMobile(window.outerWidth <= 1100);
		};
		window.addEventListener("resize", handleResize);
		handleResize();

		return () => window.removeEventListener("resize", handleResize);
	}, []);

	if (!isLoading) {
		return (
			<Loader />
		);
	}
	return (
		<div className={ isMobile ? "dialogs-wrapper-mobile" : "dialogs-wrapper" }>
			{ 
				!isMobile || (isMobile && !dialogInfo && !chatInfo) 
					?
					<DialogsList 
						dialogsList={ filteredDialogsList } 
						isMobile={ isMobile }
						handleChangeDialog={ handleChangeDialog }
						handleAddNewChat={ handleAddNewChat }
						handleSeatchDialog={ handleSeatchDialog }
						handleDeleteChatOrDialog={ handleDeleteChatOrDialog }
					/>
					: null
			}
			{  
				user ? 
					!isMobile || (isMobile && (dialogInfo || chatInfo))
						?
						<Dialog 
							user={ user } 
							chatInfo={ chatInfo }
							dialogInfo={ dialogInfo } 
							currentReplyMessage={ currentReplyMessage }
							isMobile={ isMobile }
							scrollToMessageRequest={ scrollToMessageRequest }
							handleChangeProfileModalVisibility={ handleChangeProfileModalVisibility }
							handleChangeMessage={ handleChangeMessage }
							handleSendMessage={ handleSendMessage } 
							handleDeleteMessage={ handleDeleteMessage }
							handleGetNextMessages={ handleGetNextMessages }
							handleChooseMessageForReplying={ handleChooseMessageForReplying }
							handleScrollToMessage={ handleScrollToMessage }
							handleScrollToMessageHandled={ handleScrollToMessageHandled }
							handleFetchDataBeforeScrollToBottom={ handleFetchDataBeforeScrollToBottom }
						/>
						: null
					: null
			}
			{ 
				dialogInfo &&
					<Modal
						centered
						destroyOnHidden
						footer={ null }
						open={ userProfileModalInfo.open }
						onCancel={ handleChangeProfileModalVisibility }
					>
						<ProfileModal userId={ dialogInfo.opponent.id } />
					</Modal>
			}
		</div>
	);
};

export default Dialogs;