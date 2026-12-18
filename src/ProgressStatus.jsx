export default function ProgressStatus({ status, sync }) {
    if (!status) return null;

    return (
        <small role="status" className="progressStatus">
            {status.message}
            {status.failed && (
                <button type="button" onClick={sync}>Prøv igen</button>
            )}
        </small>
    );
}
