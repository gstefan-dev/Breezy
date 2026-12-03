import { CaretLeft, CaretRight } from "@phosphor-icons/react";
import Button from "./Button";

interface PaginationProps {
    page: number;        // starts at 1
    pageCount: number;
    onChange: (page: number) => void;
}

function Pagination({ page, pageCount, onChange }: PaginationProps) {
    if (pageCount <= 1) return null; // nothing to paginate

    return (
        <nav className="pagination" aria-label="Pagination">
            <Button
                variant="ghost"
                icon={<CaretLeft size={14} weight="bold" />}
                disabled={page <= 1}
                onClick={() => onChange(page - 1)}
            >
                Previous
            </Button>
            <span className="pagination-info">
                Page {page} of {pageCount}
            </span>
            <Button
                variant="ghost"
                disabled={page >= pageCount}
                onClick={() => onChange(page + 1)}
            >
                Next <CaretRight size={14} weight="bold" />
            </Button>
        </nav>
    );
}

export default Pagination;