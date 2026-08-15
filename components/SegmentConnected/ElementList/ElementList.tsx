import CopyableField from "../../ActionField/CopyableField";
import { FileInfo, MessageInfo } from "../../RtcHandler/RtcHandler";
import styles from "./ElementList.module.css";
import DownloadableField from "../../ActionField/DownloadableField";
import { MdDescription, MdEditNote } from "react-icons/md";

function FileElement({ fileInfo }: { fileInfo: FileInfo }) {
  let text = fileInfo.name;
  if (fileInfo.received < fileInfo.size) {
    text = `(${Math.round(
      (fileInfo.received / fileInfo.size) * 100
    )}%) ${text}`;
  }

  return (
    <DownloadableField
      text={text}
      IconLegend={MdDescription}
      content={fileInfo.objectUrl}
    />
  );
}

function MessageElement({ messageInfo }: { messageInfo: MessageInfo }) {
  return <CopyableField value={messageInfo.text} IconLegend={MdEditNote} />;
}

export default function ElementList({
  elements,
}: {
  elements: (FileInfo | MessageInfo)[];
}) {
  return elements.length ? (
    <div className={styles.container}>
      {elements.map((element, idx) => (
        <div
          key={element.id}
          className={`${styles.element} ${styles.animatedElement}`}
        >
          {"text" in element ? (
            <MessageElement key={element.id} messageInfo={element} />
          ) : (
            <FileElement key={element.id} fileInfo={element} />
          )}
        </div>
      ))}
    </div>
  ) : (
    <div className={styles.empty}>No files/texts yet</div>
  );
}
