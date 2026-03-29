import { Link } from "react-router-dom";

function Sidebar() {

  return (
    <div className="w-64 h-screen bg-gray-900 text-white p-5">

      <h2 className="text-2xl font-bold mb-6">
        Trade Platform
      </h2>

      <ul className="space-y-4">

        <li>
          <Link to="/dashboard" className="hover:text-yellow-400">
            Dashboard
          </Link>
        </li>

        <li>
          <Link to="/post-requirement" className="hover:text-yellow-400">
            Post Requirement
          </Link>
        </li>

        <li>
          <Link to="/requirements" className="hover:text-yellow-400">
            Buyer Requirements
          </Link>
        </li>

        <li>
          <Link to="/suppliers" className="hover:text-yellow-400">
            Suppliers
          </Link>
        </li>

        <li>
          <Link to="/quotes" className="hover:text-yellow-400">
            Quotes
          </Link>
        </li>

        <li>
          <Link to="/samples" className="hover:text-yellow-400">
            Sample Requests
          </Link>
        </li>

        <li>
          <Link to="/deals" className="hover:text-yellow-400">
            Deal Protection
          </Link>
        </li>

        <li>
          <Link to="/messages" className="hover:text-yellow-400">
            Messages
          </Link>
        </li>

      </ul>

    </div>
  );

}

export default Sidebar;