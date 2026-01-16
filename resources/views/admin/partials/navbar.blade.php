<!-- ======= Navbar ======= -->
<header id="header" class="header fixed-top d-flex align-items-center">

    <div class="d-flex align-items-center justify-content-between">
        {{-- <a href="{{ route('dashboard') }}" class="logo d-flex align-items-center">
            @if ($getSetting)
                <img src="{{ url('upload/logos/' . $getSetting->sidebar_logo) }}" alt="" class="bg-success">
            @else
                <h1>AMC-Master</h1>
            @endif
            <span class="d-none d-lg-block">{{ $getSetting->website_name }}</span>
        </a> --}}
        <i class="bi bi-list toggle-sidebar-btn"></i>
    </div><!-- End Logo -->


    <nav class="header-nav ms-auto">
        <ul class="d-flex align-items-center">
           @php
    $user = auth()->user();
@endphp

            <li class="nav-item dropdown pe-3">

                <a class="nav-link nav-profile d-flex align-items-center pe-0" href="#" data-bs-toggle="dropdown">
                    {{-- <img src="{{ $getUser->profile_img ? url('upload/profile_images/' . $getUser->profile_img) : url('upload/profile-img.jpg') }}"
                        alt="Profile" class="rounded-circle"> --}}
                    <span class="d-none d-md-block dropdown-toggle ps-2">{{ Auth::user()->name }}</span>
                </a><!-- End Profile Iamge Icon -->

                <ul class="dropdown-menu dropdown-menu-end dropdown-menu-arrow profile">
                    <li class="dropdown-header">
                        <h6>{{ Auth::user()->name }}</h6>
                    </li>
                    <li>
                        <hr class="dropdown-divider">
                    </li>

                    <li>
                        <a class="dropdown-item d-flex align-items-center" href="#">
                            <i class="bi bi-person"></i>
                            <span>My Profile</span>
                        </a>

                    </li>

                    <li>
                        <hr class="dropdown-divider">
                    </li>
                    <li>
                        <hr class="dropdown-divider">
                    </li>

                    <li>
                        <form method="POST" action="{{ route('logout') }}">
                            @csrf
                            <a class="dropdown-item d-flex align-items-center"
                                onclick="event.preventDefault(); this.closest('form').submit();"
                                href="{{ route('logout') }}">
                                <i class="bi bi-box-arrow-right"></i>
                                <span>Sign Out</span>
                            </a>
                        </form>
                    </li>

                </ul><!-- End Profile Dropdown Items -->
            </li><!-- End Profile Nav -->

        </ul>
        <div id="profileOffcanvasContainer"></div>

    </nav><!-- End Icons Navigation -->



</header><!-- End Header -->
